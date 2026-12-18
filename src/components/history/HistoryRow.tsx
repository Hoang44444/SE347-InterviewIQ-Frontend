import { Link } from 'react-router-dom'

import { Button, Skeleton, buttonClass } from '@/components/ui'
import { MAX_SCORE, historyActionLabel, isDeletable, isResumable } from '@/constants/history'
import { SESSION_STATUS_LABEL } from '@/constants/interview'
import { ROUTES } from '@/routes/paths'
import type { InterviewHistoryItem } from '@/types/history'
import { cn } from '@/utils/cn'
import { formatDateTime, formatDurationLabel, formatScore } from '@/utils/format'

export interface HistoryRowProps {
  item: InterviewHistoryItem
  onDelete: (item: InterviewHistoryItem) => void
  /** Điểm hơn kém buổi đã chấm liền trước nó; không truyền thì không hiện. */
  delta?: number
  /** Dòng đang được chọn trên bản đồ tiến bộ. */
  isSelected?: boolean
}

/** Chấm nhỏ đầu trạng thái: đặc khi đã chấm xong, rỗng khi còn dở, đỏ khi lỗi. Chữ luôn có kèm theo. */
function StatusMark({ status }: { status: InterviewHistoryItem['status'] }) {
  const isDone = status === 'COMPLETED'
  const isFailed = status === 'FAILED'
  return (
    <span
      aria-hidden
      className={cn(
        'size-2 shrink-0 rounded-full',
        isDone && 'bg-brand-600',
        isFailed && 'bg-danger-600',
        !isDone && !isFailed && 'border-[1.5px] border-content-subtle',
      )}
    />
  )
}

/**
 * Một buổi phỏng vấn là một dòng của bảng lịch sử: ngày, tên, điểm (số lớn kèm thanh), trạng thái,
 * hành động. Dưới md bảng xếp thành khối: tên và điểm một hàng, rồi ngày, trạng thái, nút.
 * Buổi còn làm tiếp dẫn vào phòng phỏng vấn, buổi đã xong dẫn sang trang chi tiết; tiêu đề và
 * nút luôn trỏ cùng một chỗ.
 */
export function HistoryRow({ item, onDelete, delta, isSelected = false }: HistoryRowProps) {
  const title = item.title || 'Buổi phỏng vấn'
  const target = isResumable(item.status)
    ? ROUTES.interviewRoom(item.id)
    : ROUTES.historyDetail(item.id)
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
        isSelected && 'bg-surface-sunken hover:bg-surface-sunken',
      )}
    >
      <td className="px-4 py-4 align-top text-sm text-content-muted tabular-nums max-md:col-start-1 max-md:row-start-2 max-md:p-0">
        {formatDateTime(item.createdAt)}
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
                className="animate-bar-grow h-full origin-left rounded-full bg-brand-600"
                style={{ width: `${percent}%` }}
              />
            </div>
            {delta !== undefined && (
              <p className="mt-1 text-xs font-medium whitespace-nowrap text-content-muted tabular-nums">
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
        <span className="inline-flex items-center gap-2">
          <StatusMark status={item.status} />
          <span
            className={cn(
              item.status === 'FAILED' && 'text-danger-700',
              item.status === 'CANCELLED' && 'text-content-subtle line-through',
            )}
          >
            {SESSION_STATUS_LABEL[item.status]}
          </span>
        </span>
      </td>

      <td className="px-4 py-4 align-top max-md:col-span-2 max-md:row-start-4 max-md:mt-3 max-md:p-0">
        <div className="flex items-center gap-2 md:justify-end">
          <Link
            to={target}
            className={buttonClass({
              variant: 'secondary',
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
      <Skeleton className="h-72 rounded-card" />
      <div className="flex flex-col gap-3">
        {[0, 1, 2, 3].map((index) => (
          <Skeleton key={index} className="h-16 rounded-card" />
        ))}
      </div>
    </div>
  )
}
