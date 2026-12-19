import { SESSION_STATUS_LABEL } from '@/constants/interview'
import type { InterviewHistoryFilter } from '@/types/history'

export interface HistoryNoMatchProps {
  /** Bộ lọc đã cho ra trang rỗng này, không phải lựa chọn vừa bấm mà kết quả chưa về. */
  filter: InterviewHistoryFilter
  /** Có lọc thì cho bỏ từng điều kiện; không lọc mà trang vẫn rỗng thì mời về trang trước. */
  isFiltering: boolean
  onClearStatus: () => void
  onClearFromDate: () => void
  onClearToDate: () => void
  onClearAll: () => void
  /** Chỉ có khi trang rỗng không do lọc và còn trang trước để lùi về. */
  onPreviousPage?: () => void
}

function CloseIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      className="size-4"
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  )
}

/** Phễu lọc bị gạch chéo: lọc xong không còn gì. */
function FilterOffIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-6"
    >
      <path d="M4 5h16l-6 7.5V19l-4 1.5v-8z" />
      <path d="M3 3l18 18" />
    </svg>
  )
}

/** "2026-10-31" của ô ngày thành "31/10/2026". Đổi bằng tay để khỏi lệch ngày theo múi giờ. */
function formatInputDate(value: string) {
  const [year, month, day] = value.split('-')
  return day && month ? `${day}/${month}/${year}` : value
}

const chipClass =
  'inline-flex h-9 items-center gap-2 rounded-full bg-surface pr-3 pl-4 text-sm font-medium text-content ring-1 ring-border transition hover:text-danger-700 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 max-sm:min-h-11'

/**
 * Chỗ của bản đồ và bảng khi trang không có buổi nào: một khối nền xanh nhạt, căn giữa, chỉ một
 * dòng nói chuyện gì xảy ra. Mỗi điều kiện đang bật là một nút bỏ riêng, vì nới một điều kiện
 * thường đã đủ có kết quả, không cần xoá sạch.
 */
export function HistoryNoMatch({
  filter,
  isFiltering,
  onClearStatus,
  onClearFromDate,
  onClearToDate,
  onClearAll,
  onPreviousPage,
}: HistoryNoMatchProps) {
  const conditions = [
    filter.status && {
      key: 'status',
      label: SESSION_STATUS_LABEL[filter.status],
      onClear: onClearStatus,
    },
    filter.fromDate && {
      key: 'from',
      label: `Từ ${formatInputDate(filter.fromDate)}`,
      onClear: onClearFromDate,
    },
    filter.toDate && {
      key: 'to',
      label: `Đến ${formatInputDate(filter.toDate)}`,
      onClear: onClearToDate,
    },
  ].filter((condition) => !!condition)

  return (
    <section
      aria-labelledby="history-no-match-title"
      className="animate-rise-in flex flex-col items-center gap-4 rounded-sheet bg-brand-50 px-6 py-12 text-center md:py-16"
    >
      <span
        aria-hidden
        className="flex size-14 items-center justify-center rounded-full bg-surface text-brand-600"
      >
        <FilterOffIcon />
      </span>

      <div role="status">
        <h2
          id="history-no-match-title"
          className="text-xl font-bold tracking-tight text-balance text-content"
        >
          {isFiltering ? 'Không có buổi nào khớp lọc' : 'Trang này không có buổi phỏng vấn'}
        </h2>
      </div>

      {(conditions.length > 0 || isFiltering || onPreviousPage) && (
        <ul className="flex flex-wrap items-center justify-center gap-2">
          {conditions.map((condition) => (
            <li key={condition.key}>
              <button
                type="button"
                onClick={condition.onClear}
                aria-label={`Bỏ điều kiện ${condition.label}`}
                className={chipClass}
              >
                <span className="max-w-48 truncate">{condition.label}</span>
                <CloseIcon />
              </button>
            </li>
          ))}
          {(isFiltering || onPreviousPage) && (
            <li>
              <button
                type="button"
                onClick={isFiltering ? onClearAll : onPreviousPage}
                className="inline-flex h-9 items-center rounded-control bg-surface px-4 text-sm font-medium text-content ring-1 ring-border-strong transition hover:bg-surface-muted active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 max-sm:min-h-11"
              >
                {isFiltering ? 'Bỏ lọc' : 'Về trang trước'}
              </button>
            </li>
          )}
        </ul>
      )}
    </section>
  )
}
