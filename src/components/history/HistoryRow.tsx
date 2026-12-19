import { Link } from 'react-router-dom'

import { Badge, Button, Skeleton, buttonClass } from '@/components/ui'
import {
  MAX_SCORE,
  SCORE_FILL_CLASS,
  historyActionLabel,
  isDeletable,
  isResumable,
  scoreTone,
} from '@/constants/history'
import { SESSION_STATUS_LABEL, SESSION_STATUS_TONE } from '@/constants/interview'
import { ROUTES } from '@/routes/paths'
import type { InterviewHistoryItem } from '@/types/history'
import { cn } from '@/utils/cn'
import { formatDayMonth, formatDurationLabel, formatScore, formatTime } from '@/utils/format'

export interface HistoryRowProps {
  item: InterviewHistoryItem
  onDelete: (item: InterviewHistoryItem) => void
  /** Điểm hơn kém buổi đã chấm liền trước nó; không truyền thì không hiện. */
  delta?: number
  /** Dòng đang được chọn trên bản đồ tiến bộ. */
  isSelected?: boolean
}

/** Hai trạng thái đang chạy dở: chấm trong chip nhấp nháy để thấy buổi đó còn đang "sống". */
const LIVE_STATUSES: InterviewHistoryItem['status'][] = ['IN_PROGRESS', 'SCORING']

/**
 * Trạng thái là một chip cùng màu với trang chi tiết (SESSION_STATUS_TONE). Chữ luôn đi kèm
 * nên màu không phải tín hiệu duy nhất.
 */
function StatusChip({ status }: { status: InterviewHistoryItem['status'] }) {
  return (
    <Badge tone={SESSION_STATUS_TONE[status]} className="gap-1.5 px-3 py-1 text-sm">
      <span
        aria-hidden
        className={cn(
          'size-1.5 shrink-0 rounded-full bg-current',
          LIVE_STATUSES.includes(status) && 'animate-pulse',
        )}
      />
      {SESSION_STATUS_LABEL[status]}
    </Badge>
  )
}

/** Chênh lệch so với buổi trước: tăng xanh, giảm đỏ, bằng thì xám. */
function deltaClass(delta: number): string {
  if (delta > 0) return 'bg-success-50 text-success-700'
  if (delta < 0) return 'bg-danger-50 text-danger-700'
  return 'bg-surface-sunken text-content-muted'
}

/**
 * Một buổi phỏng vấn là một dòng của bảng lịch sử: ngày, tên, điểm (số lớn kèm thanh), trạng thái,
 * hành động. Dưới md bảng xếp thành khối: tên và điểm một hàng, rồi ngày, trạng thái, nút.
 * Buổi còn làm tiếp dẫn vào phòng phỏng vấn, buổi đã xong dẫn sang trang chi tiết; tiêu đề và
 * nút luôn trỏ cùng một chỗ.
 */
export function HistoryRow({ item, onDelete, delta, isSelected = false }: HistoryRowProps) {
  const title = item.title || 'Buổi phỏng vấn'
  const resumable = isResumable(item.status)
  const target = resumable ? ROUTES.interviewRoom(item.id) : ROUTES.historyDetail(item.id)
  const percent =
    item.overallScore === null
      ? 0
      : Math.min(100, Math.max(0, (item.overallScore / MAX_SCORE) * 100))

  return (
    <tr
      id={`history-row-${item.id}`}
      data-selected={isSelected || undefined}
      className={cn(
        'border-b border-border transition-colors hover:bg-surface-muted max-md:grid max-md:grid-cols-[minmax(0,1fr)_auto] max-md:gap-x-4 max-md:gap-y-1 max-md:px-2 max-md:py-4',
        // Buổi còn dở là việc duy nhất người dùng cần làm tiếp trên trang, nên cả dòng được tô nhạt.
        resumable && 'bg-info-50 hover:bg-info-100',
        isSelected && 'bg-surface-sunken hover:bg-surface-sunken',
      )}
    >
      <td className="px-4 py-4 align-top tabular-nums max-md:col-start-1 max-md:row-start-2 max-md:p-0">
        {/* Năm đã ở tiêu đề tháng. Dưới md ngày và giờ nằm chung một dòng phụ. */}
        <time dateTime={item.createdAt} className="flex gap-x-2 md:flex-col">
          <span className="text-sm font-semibold text-content max-md:font-normal max-md:text-content-muted md:text-base">
            {formatDayMonth(item.createdAt)}
          </span>
          <span className="text-sm text-content-subtle">{formatTime(item.createdAt)}</span>
        </time>
      </td>

      <td className="min-w-0 px-4 py-4 align-top max-md:col-start-1 max-md:row-start-1 max-md:p-0">
        <h3 className="text-base font-semibold wrap-anywhere text-content">
          <Link to={target} className="hover:underline focus-visible:outline-brand-600">
            {title}
          </Link>
        </h3>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-content-subtle">
          <span>{item.totalQuestions} câu hỏi</span>
          <span className="tabular-nums">{formatDurationLabel(item.durationSeconds)}</span>
          {item.isFlagged && (
            <span className="font-medium text-content">
              {item.cheatEventCount} cảnh báo gian lận
            </span>
          )}
        </p>
      </td>

      <td className="px-4 py-4 align-top max-md:col-start-2 max-md:row-span-3 max-md:row-start-1 max-md:p-0 max-md:text-right">
        {item.overallScore === null ? (
          <p className="text-2xl leading-none font-bold text-content-subtle">
            <span aria-hidden>—</span>
            <span className="sr-only">Chưa có điểm</span>
          </p>
        ) : (
          <>
            <p className="text-2xl leading-none font-bold tracking-tight text-content tabular-nums">
              {formatScore(item.overallScore)}
              <span className="text-xs font-medium tracking-normal text-content-subtle">
                /{MAX_SCORE}
              </span>
            </p>
            {/* Thanh chỉ nhắc lại con số nên ẩn với trình đọc màn hình. */}
            <div
              aria-hidden
              className="mt-2 h-1 w-full overflow-hidden rounded-full bg-surface-sunken max-md:ml-auto max-md:w-16"
            >
              <div
                className={cn(
                  'animate-bar-grow h-full origin-left rounded-full',
                  SCORE_FILL_CLASS[scoreTone(item.overallScore)],
                )}
                style={{ width: `${percent}%` }}
              />
            </div>
            {delta !== undefined && (
              <p
                className={cn(
                  'mt-2 inline-flex rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap tabular-nums',
                  deltaClass(delta),
                )}
              >
                <span aria-hidden>{delta > 0 ? '▲ ' : delta < 0 ? '▼ ' : ''}</span>
                <span className="max-md:sr-only">
                  {delta > 0 ? 'Tăng ' : delta < 0 ? 'Giảm ' : 'Giữ nguyên '}
                </span>
                {delta !== 0 && formatScore(Math.abs(delta))}
                <span className="max-md:sr-only"> so với trước</span>
              </p>
            )}
          </>
        )}
      </td>

      <td className="px-4 py-4 align-top text-sm text-content max-md:col-start-1 max-md:row-start-3 max-md:p-0">
        <StatusChip status={item.status} />
      </td>

      <td className="px-4 py-4 align-top max-md:col-span-2 max-md:row-start-4 max-md:mt-3 max-md:p-0">
        <div className="flex items-center gap-2 md:justify-end">
          <Link
            to={target}
            className={buttonClass({
              variant: resumable ? 'primary' : 'secondary',
              className: 'whitespace-nowrap max-sm:min-h-11',
            })}
          >
            {historyActionLabel(item.status)}
          </Link>
          {isDeletable(item.status) ? (
            <Button
              variant="ghost"
              className="max-sm:min-h-11 sm:w-16"
              aria-label={`Xoá ${title}`}
              onClick={() => onDelete(item)}
            >
              Xoá
            </Button>
          ) : (
            <span aria-hidden className="hidden w-16 md:block" />
          )}
        </div>
      </td>
    </tr>
  )
}

/** Khung giữ chỗ đúng hình bản đồ và bảng, để trang hiện ra không làm bố cục giật. */
export function HistoryListSkeleton() {
  return (
    <div role="status" aria-busy aria-label="Đang tải lịch sử" className="flex flex-col gap-8">
      <Skeleton className="h-72 rounded-sheet" />
      <div className="flex flex-col gap-3">
        {[0, 1, 2, 3].map((index) => (
          <Skeleton key={index} className="h-16 rounded-card" />
        ))}
      </div>
    </div>
  )
}
