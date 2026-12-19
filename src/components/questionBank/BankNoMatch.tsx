import { DIFFICULTY_LABEL, DOMAIN_LABEL } from '@/constants/interview'
import type { BankFilter } from '@/types/questionBank'

import { ProgressRing } from './ProgressRing'

export interface BankNoMatchProps {
  filter: BankFilter
  /** Có lọc thì gợi ý bỏ từng điều kiện; không lọc mà trang vẫn rỗng thì mời về trang trước. */
  isFiltering: boolean
  onClearDomain: () => void
  onClearDifficulty: () => void
  onClearSearch: () => void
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

/** Mô tả bộ lọc đang bật bằng một câu đọc được, ví dụ "thuộc lĩnh vực Tình huống, ở mức Khó". */
function describe(filter: BankFilter) {
  const parts: string[] = []
  if (filter.domain) parts.push(`thuộc lĩnh vực ${DOMAIN_LABEL[filter.domain]}`)
  if (filter.difficulty) parts.push(`ở mức ${DIFFICULTY_LABEL[filter.difficulty]}`)
  if (filter.search.trim()) parts.push(`có chữ “${filter.search.trim()}”`)
  return parts.join(', ')
}

const chipClass =
  'inline-flex h-9 items-center gap-2 rounded-full bg-surface pr-3 pl-4 text-sm font-medium text-content transition hover:text-danger-700 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 max-sm:min-h-11'

/**
 * Chỗ của khung đọc khi trang không có câu nào: vẫn là thẻ nền xanh nhạt cùng vị trí, cùng cỡ,
 * nên đổi lọc ra rỗng chỉ thay nội dung khối chứ không đảo bố cục. Mỗi điều kiện đang bật là một
 * nút bỏ riêng, vì nới một điều kiện thường đã đủ có kết quả, không cần xoá sạch.
 */
export function BankNoMatch({
  filter,
  isFiltering,
  onClearDomain,
  onClearDifficulty,
  onClearSearch,
  onClearAll,
  onPreviousPage,
}: BankNoMatchProps) {
  const conditions = [
    filter.domain && { key: 'domain', label: DOMAIN_LABEL[filter.domain], onClear: onClearDomain },
    filter.difficulty && {
      key: 'difficulty',
      label: DIFFICULTY_LABEL[filter.difficulty],
      onClear: onClearDifficulty,
    },
    filter.search.trim() && {
      key: 'search',
      label: `“${filter.search.trim()}”`,
      onClear: onClearSearch,
    },
  ].filter((condition) => !!condition)

  return (
    <section
      aria-labelledby="bank-no-match-title"
      className="animate-rise-in flex flex-col gap-6 overflow-hidden rounded-sheet bg-brand-50 p-6 text-content md:p-8 lg:h-full"
    >
      <div aria-hidden className="flex items-center gap-3">
        <ProgressRing value={0} />
        <p className="text-sm text-content-muted tabular-nums">
          <span className="font-semibold text-content">0</span> câu
        </p>
      </div>

      <div role="status" className="flex flex-1 flex-col gap-3">
        <h2
          id="bank-no-match-title"
          className="text-3xl leading-tight font-semibold tracking-tight text-balance text-brand-600 md:text-4xl"
        >
          {isFiltering ? 'Không có câu nào khớp bộ lọc' : 'Trang này không có câu hỏi'}
        </h2>
        <p className="max-w-md text-base text-pretty text-content-muted">
          {isFiltering
            ? `Ngân hàng chưa có câu nào ${describe(filter)}. Bỏ bớt một điều kiện thường là đủ thấy lại câu hỏi.`
            : 'Có thể câu ở trang này vừa bị xoá. Về trang trước để xem tiếp các câu đã lưu.'}
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {conditions.length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-sm text-content-muted">Đang lọc theo</p>
            <ul className="flex flex-wrap gap-2">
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
            </ul>
          </div>
        )}
        {(isFiltering || onPreviousPage) && (
          <button
            type="button"
            onClick={isFiltering ? onClearAll : onPreviousPage}
            className="inline-flex h-12 items-center justify-center self-start rounded-full bg-brand-600 px-6 font-semibold text-white transition hover:bg-brand-500 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          >
            {isFiltering ? 'Bỏ lọc để xem tất cả' : 'Về trang trước'}
          </button>
        )}
      </div>
    </section>
  )
}
