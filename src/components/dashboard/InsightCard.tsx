import { useState, type ReactNode } from 'react'

import { Link } from 'react-router-dom'

import { Button, buttonClass, Card, Spinner } from '@/components/ui'
import { FEEDBACK_CATEGORY_LABEL } from '@/constants/scoring'
import { ROUTES } from '@/routes/paths'
import type {
  HistoryInsight,
  HistoryInsightState,
  InsightFeedbackItem,
  InsightRecommendation,
  InterviewStatsSession,
} from '@/types/dashboard'
import { cn } from '@/utils/cn'
import { formatDateTime, formatScore } from '@/utils/format'

export interface InsightCardProps {
  state: HistoryInsightState | null
  isLoading: boolean
  loadError: string
  onReload: () => void
  onRefresh: () => void
  isRefreshing: boolean
  refreshError: string
  /**
   * Các buổi gần nhất, cũ nhất trước, để dựng dải số liệu trên khối kết luận.
   * Bỏ trống khi trang đang lọc theo ngày: nhận xét luôn tính trên toàn bộ lịch
   * sử, số liệu của một khoảng ngày đặt cạnh nó sẽ lệch nhau.
   */
  trend?: InterviewStatsSession[]
}

function ChevronIcon({ isOpen }: { isOpen: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('size-4 transition-transform duration-200', isOpen && 'rotate-180')}
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  )
}

/**
 * Tách câu đầu của nhận xét làm câu kết luận. Câu kết thúc ở dấu chấm, chấm than
 * hoặc hỏi theo sau là chữ hoa, nên số thập phân như "5.3" không bị cắt nhầm.
 */
function splitVerdict(text: string): { verdict: string; rest: string } {
  const trimmed = text.trim()
  const match = /^(.+?[.!?])\s+(?=\p{Lu})/u.exec(trimmed)
  if (!match) return { verdict: trimmed, rest: '' }
  return { verdict: match[1], rest: trimmed.slice(match[0].length) }
}

function CheckIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="mt-0.5 size-5 shrink-0 text-success-700"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.5l2.5 2.5L16 9.5" />
    </svg>
  )
}

function FixIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="mt-0.5 size-5 shrink-0 text-warning-700"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5M12 16.5h.01" />
    </svg>
  )
}

/**
 * Điểm tổng các buổi gần nhất thành một dòng chữ, buổi mới nhất đậm. Thay cho một con số
 * khổng lồ: người đọc thấy cả hướng đi lẫn điểm hiện tại mà không tranh chỗ với câu kết luận.
 */
function ScoreHistory({ trend }: { trend: InterviewStatsSession[] }) {
  return (
    <p className="text-sm text-content-muted tabular-nums">
      Điểm tổng{' '}
      {trend.map((session, index) => (
        <span key={session.id}>
          {index > 0 && (
            <span aria-hidden className="px-1 text-content-subtle">
              →
            </span>
          )}
          {index > 0 && <span className="sr-only">, rồi </span>}
          <span className={cn(index === trend.length - 1 && 'font-semibold text-content')}>
            {formatScore(session.overallScore)}
          </span>
        </span>
      ))}
    </p>
  )
}

function FeedbackList({
  title,
  icon,
  items,
  showDetails,
}: {
  title: string
  icon: ReactNode
  items: InsightFeedbackItem[]
  showDetails: boolean
}) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="font-semibold text-content">{title}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-content-subtle">Chưa có.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <li key={`${item.category}-${item.title}`} className="flex gap-3">
              {icon}
              <div className="flex min-w-0 flex-col gap-0.5">
                <p className="text-pretty text-content">{item.title}</p>
                <p className="text-sm text-content-subtle">
                  {FEEDBACK_CATEGORY_LABEL[item.category] ?? item.category}
                </p>
                {showDetails && item.description && (
                  <p className="mt-1 text-sm text-content-muted">{item.description}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

/**
 * Kế hoạch cho buổi tới trong khối Night Ink, nơi duy nhất có nền đặc trên thẻ: đây là việc
 * người dùng cần làm tiếp, nên nó được nhấn và đi kèm nút mở buổi luyện mới.
 */
function NextSession({
  items,
  showDetails,
}: {
  items: InsightRecommendation[]
  showDetails: boolean
}) {
  if (items.length === 0) return null
  return (
    <aside className="m-2 flex flex-col gap-6 rounded-card bg-brand-600 p-6 text-white md:p-8 lg:col-span-2 lg:self-start">
      <h3 className="font-semibold">Buổi tới, hãy thử</h3>
      <ol className="flex flex-col gap-4">
        {items.map((item, index) => (
          <li key={item.title} className="flex gap-3">
            <span
              aria-hidden
              className="flex size-6 shrink-0 items-center justify-center rounded-full border border-white/30 text-xs font-semibold tabular-nums"
            >
              {index + 1}
            </span>
            <div className="flex min-w-0 flex-col gap-1">
              <p className="font-medium text-pretty">{item.title}</p>
              {showDetails && item.description && (
                <p className="text-sm text-white/80">{item.description}</p>
              )}
            </div>
          </li>
        ))}
      </ol>
      <Link
        to={ROUTES.interviewNew}
        className={cn(
          buttonClass({ size: 'sm' }),
          'self-start bg-white text-brand-600 hover:bg-white/90 focus-visible:outline-white',
        )}
      >
        Luyện buổi mới
      </Link>
    </aside>
  )
}

interface InsightReportProps {
  insight: HistoryInsight
  isStale: boolean
  trend?: InterviewStatsSession[]
  action: ReactNode
  status: ReactNode
}

/**
 * Bản nhận xét đã có: thẻ trắng yên tĩnh, câu kết luận ở cỡ chữ đọc kèm dòng lịch sử điểm,
 * điểm mạnh và điểm cần sửa thành hai cột, kế hoạch buổi tới trong khối Night Ink. Đoạn tóm
 * tắt và mô tả từng ý nằm sau một nút chung để lướt một lượt là nắm được.
 */
function InsightReport({ insight, isStale, trend, action, status }: InsightReportProps) {
  const [showDetails, setShowDetails] = useState(false)
  const { verdict, rest } = splitVerdict(insight.overallFeedback)
  const hasDetails =
    rest !== '' ||
    [...insight.strengths, ...insight.weaknesses, ...insight.recommendations].some(
      (item) => item.description.trim() !== '',
    )

  return (
    <article className="rounded-panel border border-border bg-surface">
      <div className="grid lg:grid-cols-5">
        <div
          className={cn(
            'flex flex-col gap-6 p-6 md:p-8',
            insight.recommendations.length > 0 ? 'lg:col-span-3' : 'lg:col-span-5',
          )}
        >
          <header className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <h2 className="font-semibold text-content">Nhận xét tổng hợp từ AI</h2>
              <p className="text-sm text-content-subtle">
                Dựa trên {insight.basedOnSessionCount} buổi · tạo lúc{' '}
                {formatDateTime(insight.generatedAt)}
              </p>
              {isStale && (
                <p className="text-sm text-content-muted">Có buổi mới từ lần tạo trước</p>
              )}
            </div>
            {action}
          </header>

          {status && <div className="flex flex-col gap-1">{status}</div>}

          <div className="flex flex-col gap-2">
            <p className="text-lg leading-relaxed font-medium text-pretty text-content">
              {verdict}
            </p>
            {trend && trend.length >= 2 && <ScoreHistory trend={trend} />}
            {showDetails && rest && <p className="mt-2 text-content-muted">{rest}</p>}
          </div>

          <div className="grid gap-6 border-t border-border pt-6 sm:grid-cols-2">
            <FeedbackList
              title="Đang làm tốt"
              icon={<CheckIcon />}
              items={insight.strengths}
              showDetails={showDetails}
            />
            <FeedbackList
              title="Cần cải thiện"
              icon={<FixIcon />}
              items={insight.weaknesses}
              showDetails={showDetails}
            />
          </div>

          {hasDetails && (
            <Button
              variant="ghost"
              size="sm"
              className="self-start"
              aria-expanded={showDetails}
              onClick={() => setShowDetails((value) => !value)}
            >
              {showDetails ? 'Thu gọn' : 'Xem phân tích chi tiết'}
              <ChevronIcon isOpen={showDetails} />
            </Button>
          )}
        </div>

        <NextSession items={insight.recommendations} showDetails={showDetails} />
      </div>
    </article>
  )
}

/**
 * Nhận xét AI về toàn bộ quá trình luyện tập.
 *
 * Nút chỉ hiện khi bấm có ích: chưa có nhận xét, hoặc nhận xét đã cũ vì có buổi
 * mới. Bấm khi lịch sử không đổi thì backend cũng chỉ trả lại bản cũ.
 */
export function InsightCard({
  state,
  isLoading,
  loadError,
  onReload,
  onRefresh,
  isRefreshing,
  refreshError,
  trend,
}: InsightCardProps) {
  const header = (action?: ReactNode) => (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="font-semibold text-content">Nhận xét tổng hợp từ AI</h2>
        <p className="text-sm text-content-muted">
          Điểm mạnh, điểm yếu lặp lại và gợi ý cho buổi luyện tập tiếp theo.
        </p>
      </div>
      {action}
    </div>
  )

  if (isLoading) {
    return (
      <Card className="flex flex-col gap-4">
        {header()}
        <div className="flex justify-center py-6">
          <Spinner label="Đang tải nhận xét" />
        </div>
      </Card>
    )
  }

  if (loadError || !state) {
    return (
      <Card className="flex flex-col gap-4">
        {header()}
        <p className="text-sm text-danger-700">{loadError}</p>
        <Button variant="secondary" size="sm" className="self-start" onClick={onReload}>
          Thử lại
        </Button>
      </Card>
    )
  }

  const { insight } = state
  const canRefresh = state.canGenerate && (insight === null || state.isStale)
  const status = (
    <>
      {refreshError && (
        <p role="alert" className="text-sm text-danger-700">
          {refreshError}
        </p>
      )}
      {isRefreshing && (
        <p className="text-sm text-content-muted">AI đang đọc lại lịch sử của bạn, chờ vài giây…</p>
      )}
    </>
  )

  if (insight) {
    return (
      <InsightReport
        insight={insight}
        isStale={state.isStale}
        trend={trend}
        action={
          canRefresh && (
            <Button size="sm" isLoading={isRefreshing} onClick={onRefresh}>
              Cập nhật nhận xét
            </Button>
          )
        }
        status={(refreshError || isRefreshing) && status}
      />
    )
  }

  const action = canRefresh ? (
    <Button size="sm" isLoading={isRefreshing} onClick={onRefresh}>
      Tạo nhận xét
    </Button>
  ) : undefined

  return (
    <Card className="flex flex-col gap-4">
      {header(action)}
      {status}

      {!state.canGenerate && (
        <p className="text-sm text-content-muted">
          Cần ít nhất {state.minCompletedSessions} buổi đã chấm xong để AI tổng hợp nhận xét. Bạn
          đang có {state.completedSessions} buổi.
        </p>
      )}

      {state.canGenerate && !isRefreshing && (
        <p className="text-sm text-content-muted">
          Bạn đã có {state.completedSessions} buổi đã chấm. Bấm “Tạo nhận xét” để AI đọc toàn bộ
          lịch sử và chỉ ra điểm mạnh, điểm yếu.
        </p>
      )}
    </Card>
  )
}
