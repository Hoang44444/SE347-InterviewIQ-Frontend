import { Link } from 'react-router-dom'

import { ResultSummary } from './ResultSummary'

import { Button, Card, Spinner, Stack } from '@/components/ui'
import type { InterviewSessionStatus } from '@/types/interview'
import type { SessionResult } from '@/types/scoring'

/** Lời nhắc cho từng trạng thái chưa có kết quả. */
const PENDING_NOTICE: Record<InterviewSessionStatus, { title: string; description: string }> = {
  CREATED: {
    title: 'Buổi phỏng vấn chưa bắt đầu',
    description: 'Vào phòng để bắt đầu trả lời câu hỏi.',
  },
  IN_PROGRESS: {
    title: 'Buổi phỏng vấn đang diễn ra',
    description: 'Trả lời hết câu hỏi rồi nộp bài để được chấm điểm.',
  },
  SUBMITTED: {
    title: 'Đã nộp, đang chờ chấm điểm',
    description: 'Kết quả sẽ hiện ở đây ngay khi hệ thống chấm xong.',
  },
  SCORING: {
    title: 'Hệ thống đang chấm bài',
    description: 'Việc này thường mất vài phút. Bấm kiểm tra lại để xem đã xong chưa.',
  },
  COMPLETED: {
    title: 'Chưa lấy được điểm',
    description: 'Buổi đã hoàn thành nhưng hệ thống chưa trả về kết quả chấm.',
  },
  FAILED: {
    title: 'Chấm điểm thất bại',
    description: 'Câu trả lời của bạn vẫn được lưu. Hãy thử kiểm tra lại sau.',
  },
  CANCELLED: {
    title: 'Buổi phỏng vấn đã huỷ',
    description: 'Buổi bị huỷ nên không có điểm và nhận xét.',
  },
}

export interface HistoryResultPanelProps {
  status: InterviewSessionStatus
  result: SessionResult | null
  isLoading: boolean
  loadError: string
  onRetry: () => void
  /** Đường vào phòng phỏng vấn, cho buổi còn làm tiếp được. */
  roomTo: string
}

/**
 * Dải điểm của trang chi tiết: điểm tổng và ba tiêu chí khi đã chấm xong, còn lại là lời nhắc
 * đúng với trạng thái của buổi (đang chấm, thất bại, huỷ...). Nhận xét chi tiết nằm ở tab riêng.
 *
 * API lịch sử chừa sẵn hai field score/summary nhưng hiện luôn trả null, nên
 * trang gọi riêng endpoint của Scoring module và truyền kết quả vào đây. Khi
 * API lịch sử tự trả dữ liệu thì chỉ cần đổi nguồn của prop `result`.
 */
export function HistoryResultPanel({
  status,
  result,
  isLoading,
  loadError,
  onRetry,
  roomTo,
}: HistoryResultPanelProps) {
  return (
    <Card padding="lg" className="animate-rise-in">
      <Stack gap="lg">
        <h2 className="sr-only">Điểm</h2>

        {isLoading ? (
          <div role="status" aria-label="Đang tải kết quả" className="flex justify-center py-8">
            <Spinner size="lg" />
          </div>
        ) : result ? (
          <ResultSummary scores={result.scores} />
        ) : loadError ? (
          <Stack gap="sm">
            <p
              role="alert"
              className="rounded-card bg-warning-50 px-4 py-3 text-sm text-warning-700"
            >
              Chưa tải được kết quả: {loadError}
            </p>
            <Button variant="secondary" className="self-start" onClick={onRetry}>
              Thử lại
            </Button>
          </Stack>
        ) : (
          <PendingNotice status={status} onRetry={onRetry} roomTo={roomTo} />
        )}
      </Stack>
    </Card>
  )
}

function PendingNotice({
  status,
  onRetry,
  roomTo,
}: {
  status: InterviewSessionStatus
  onRetry: () => void
  roomTo: string
}) {
  const notice = PENDING_NOTICE[status]
  const canEnterRoom = status === 'CREATED' || status === 'IN_PROGRESS'

  return (
    <Stack gap="sm">
      <p className="font-medium text-content">{notice.title}</p>
      <p className="text-sm text-content-muted">{notice.description}</p>
      {canEnterRoom ? (
        <Link
          to={roomTo}
          className="inline-flex h-10 items-center justify-center self-start rounded-control bg-brand-600 px-4 text-sm font-medium text-white transition hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          {status === 'CREATED' ? 'Vào phòng' : 'Tiếp tục'}
        </Link>
      ) : (
        status !== 'CANCELLED' && (
          <Button variant="secondary" className="self-start" onClick={onRetry}>
            Kiểm tra lại
          </Button>
        )
      )}
    </Stack>
  )
}
