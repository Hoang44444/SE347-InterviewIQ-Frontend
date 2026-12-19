import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'

import { HistoryQuestionPanel, HistoryResultPanel, SessionInfoPanel } from '@/components/history'
import { FeedbackList } from '@/components/scoring'
import {
  Badge,
  Button,
  buttonClass,
  EmptyState,
  PageHeader,
  Spinner,
  Stack,
  Tabs,
  tabPanelProps,
  type TabItem,
} from '@/components/ui'
import { SESSION_STATUS_LABEL, SESSION_STATUS_TONE } from '@/constants/interview'
import { SCORING_STREAM_STATUS_LABEL } from '@/constants/scoring'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useHistoryQuestions } from '@/hooks/useHistoryQuestions'
import { useInterviewHistoryDetail } from '@/hooks/useInterviewHistoryDetail'
import { useScoringStream } from '@/hooks/useScoringStream'
import { useSessionResult } from '@/hooks/useSessionResult'
import { useToast } from '@/hooks/useToast'
import { ROUTES } from '@/routes/paths'
import { cn } from '@/utils/cn'

type DetailTab = 'feedback' | 'questions' | 'info'

export function HistoryDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  // Hướng của lần đổi tab gần nhất, để nội dung mới trượt vào từ đúng phía. Null là chưa đổi lần nào.
  const [slide, setSlide] = useState<'next' | 'prev' | null>(null)
  const { detail, isLoading, loadError, isNotFound, reload } = useInterviewHistoryDetail(id)

  const toast = useToast()

  useDocumentTitle(detail ? detail.title || 'Buổi phỏng vấn' : 'Chi tiết buổi phỏng vấn')

  const { connectionState } = useScoringStream({
    enabled: detail?.status === 'SUBMITTED' || detail?.status === 'SCORING',
    sessionId: detail?.id ?? null,
    onReconnected: reload,
    onScored: () => {
      toast.success('Đã có kết quả chấm điểm', 'Bảng điểm và nhận xét đã sẵn sàng.')
      reload()
    },
    onFailed: (error) => {
      toast.error('Chấm điểm thất bại', error)
      reload()
    },
  })

  const streamStatusLabel = SCORING_STREAM_STATUS_LABEL[connectionState]

  /**
   * Chỉ buổi đã hoàn thành mới có kết quả chấm; gọi cho trạng thái khác chỉ nhận
   * về 400.
   *
   * Không tắt hook khi `detail.score` đã có dữ liệu, dù nghe thì đó là một
   * request tiết kiệm được: endpoint của Scoring trả nhiều hơn hẳn — biểu đồ
   * cảm xúc theo từng câu, tên model và phiên bản prompt — còn API lịch sử chỉ
   * có mấy con số điểm. Tắt theo `detail.score` từng làm buổi đã chấm xong hiện
   * ra "Chưa lấy được điểm", vì không nhánh nào đọc `detail.score` cả.
   */
  const sessionResult = useSessionResult(detail?.id ?? null, detail?.status === 'COMPLETED')

  const questionList = useHistoryQuestions(detail)

  /**
   * Buổi đã hoàn thành thì "kiểm tra lại" là tải lại kết quả chấm. Các trạng
   * thái khác thì tải lại chính chi tiết: thứ người dùng đang đợi là trạng thái
   * chuyển sang COMPLETED, chứ không phải một kết quả chưa thể tồn tại.
   */
  function handleRetryResult() {
    if (detail?.status === 'COMPLETED') sessionResult.reload()
    else reload()
  }

  const backLink = (
    <Link
      to={ROUTES.history}
      className="text-sm text-brand-600 underline-offset-4 hover:underline focus-visible:outline-brand-600"
    >
      &lsaquo; Lịch sử phỏng vấn
    </Link>
  )

  if (isLoading) {
    return (
      <div role="status" aria-label="Đang tải chi tiết" className="flex justify-center py-16">
        <Spinner size="lg" />
      </div>
    )
  }

  // 404 của backend gộp "không tồn tại" và "của người khác" để không ai dò được
  // id nào có thật, nên thông báo ở đây cũng không đoán là trường hợp nào.
  if (isNotFound) {
    return (
      <Stack gap="lg">
        {backLink}
        <EmptyState
          title="Không tìm thấy buổi phỏng vấn"
          description="Buổi này không tồn tại hoặc không thuộc tài khoản của bạn."
          action={
            <Link to={ROUTES.history} className={buttonClass()}>
              Về danh sách
            </Link>
          }
        />
      </Stack>
    )
  }

  if (!detail) {
    return (
      <Stack gap="lg">
        {backLink}
        <Stack gap="sm">
          <p role="alert" className="rounded-card bg-warning-50 px-4 py-3 text-sm text-warning-700">
            Chưa tải được buổi phỏng vấn: {loadError || 'Hãy thử lại.'}
          </p>
          <Button variant="secondary" className="self-start" onClick={reload}>
            Tải lại
          </Button>
        </Stack>
      </Stack>
    )
  }

  const result = sessionResult.result
  const tabs: TabItem<DetailTab>[] = [
    ...(result ? [{ id: 'feedback' as const, label: 'Nhận xét' }] : []),
    { id: 'questions', label: 'Từng câu' },
    {
      id: 'info',
      label: 'Thông tin',
      badge: detail.isFlagged ? (
        <Badge tone="warning">
          {detail.cheatSummary.totalCount}
          <span className="sr-only"> cảnh báo trong buổi</span>
        </Badge>
      ) : undefined,
    },
  ]
  const requestedTab = searchParams.get('tab')
  const activeTab: DetailTab =
    tabs.find((tab) => tab.id === requestedTab)?.id ?? (result ? 'feedback' : 'questions')

  function handleTabChange(next: DetailTab) {
    const from = tabs.findIndex((tab) => tab.id === activeTab)
    const to = tabs.findIndex((tab) => tab.id === next)
    setSlide(to > from ? 'next' : 'prev')
    // Đổi tab vẫn ở trang này: giữ nguyên vị trí cuộn, đừng để ScrollRestoration kéo về đầu.
    setSearchParams({ tab: next }, { replace: true, preventScrollReset: true })
  }

  return (
    <div className="flex flex-col gap-4 lg:h-[calc(100dvh-var(--result-chrome))] lg:min-h-[32rem]">
      <PageHeader
        compact
        className="shrink-0"
        title={detail.title || 'Buổi phỏng vấn'}
        description={streamStatusLabel || undefined}
        actions={
          <>
            {backLink}
            <Badge tone={SESSION_STATUS_TONE[detail.status]}>
              {SESSION_STATUS_LABEL[detail.status]}
            </Badge>
          </>
        }
      />

      <div className="shrink-0">
        <HistoryResultPanel
          status={detail.status}
          result={result}
          isLoading={sessionResult.isLoading}
          loadError={sessionResult.loadError}
          onRetry={handleRetryResult}
          roomTo={ROUTES.interviewRoom(detail.id)}
        />
      </div>

      <Tabs
        className="shrink-0"
        tabs={tabs}
        value={activeTab}
        onChange={handleTabChange}
        idPrefix="result"
        ariaLabel="Nội dung kết quả"
      />

      <div
        key={activeTab}
        {...tabPanelProps('result', activeTab)}
        className={cn(
          'flex min-h-0 flex-1 flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600',
          activeTab === 'questions' ? 'lg:overflow-hidden' : 'lg:overflow-y-auto lg:pr-2',
          slide === 'next' && 'animate-tab-in-next',
          slide === 'prev' && 'animate-tab-in-prev',
        )}
      >
        {activeTab === 'feedback' && result && (
          <FeedbackList summary={result.summary} scoredAt={result.scores.scoredAt} />
        )}
        {activeTab === 'questions' && (
          <HistoryQuestionPanel
            status={detail.status}
            questions={questionList.questions}
            isLoading={questionList.isLoading}
            loadError={questionList.loadError}
            isAnswerless={questionList.isAnswerless}
            onRetry={questionList.reload}
            emotions={result?.emotionTimeline ?? []}
          />
        )}
        {activeTab === 'info' && <SessionInfoPanel detail={detail} />}
      </div>
    </div>
  )
}
