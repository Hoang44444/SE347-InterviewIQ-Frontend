import { useId } from 'react'

import { Button } from '@/components/ui'
import { DIFFICULTY_LABEL, DOMAIN_LABEL } from '@/constants/interview'
import { BANK_SEARCH_MAX_LENGTH } from '@/constants/questionBank'
import type { QuestionDifficulty, QuestionDomain } from '@/types/interview'
import type { BankFilter } from '@/types/questionBank'
import { cn } from '@/utils/cn'

export interface BankToolbarProps {
  filter: BankFilter
  /** Nội dung ô tìm kiếm đang gõ; có thể đi trước `filter.search` vì debounce. */
  searchText: string
  onDomainChange: (domain: QuestionDomain | '') => void
  onDifficultyChange: (difficulty: QuestionDifficulty | '') => void
  onSearchChange: (text: string) => void
  onClear: () => void
  canClear: boolean
}

interface SegmentedProps<T extends string> {
  legend: string
  value: T | ''
  options: { value: T | ''; label: string }[]
  onChange: (value: T | '') => void
}

/**
 * Nhóm chọn một trong vài mục, bấm một lần là xong. Dựng từ radio thật nên mũi tên và Tab đúng
 * như trình duyệt; mục đang chọn là khối xanh đêm, các mục còn lại chỉ có viền mảnh.
 */
function Segmented<T extends string>({ legend, value, options, onChange }: SegmentedProps<T>) {
  const name = useId()
  return (
    <fieldset className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
      <legend className="sr-only">{legend}</legend>
      <span aria-hidden className="text-sm font-medium text-content-muted">
        {legend}
      </span>
      <div role="radiogroup" aria-label={legend} className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option.value || 'all'} className="relative cursor-pointer">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span
              className={cn(
                'inline-flex h-10 items-center rounded-full px-4 text-sm font-medium transition max-sm:min-h-11',
                'text-content-muted ring-1 ring-border-strong ring-inset hover:bg-surface-sunken',
                'peer-checked:bg-brand-600 peer-checked:text-white peer-checked:ring-brand-600 peer-checked:hover:bg-brand-600',
                'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-600',
              )}
            >
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

const DOMAIN_OPTIONS: SegmentedProps<QuestionDomain>['options'] = [
  { value: '', label: 'Tất cả' },
  ...(Object.keys(DOMAIN_LABEL) as QuestionDomain[]).map((value) => ({
    value,
    label: DOMAIN_LABEL[value],
  })),
]

const DIFFICULTY_OPTIONS: SegmentedProps<QuestionDifficulty>['options'] = [
  { value: '', label: 'Tất cả' },
  ...(Object.keys(DIFFICULTY_LABEL) as QuestionDifficulty[]).map((value) => ({
    value,
    label: DIFFICULTY_LABEL[value],
  })),
]

/**
 * Thanh lọc của trang ngân hàng: một ô tìm rộng, rồi hai nhóm chọn nhanh. Chỉ có đúng ba điều
 * kiện vì backend chỉ nhận ba tham số đó (lĩnh vực, độ khó, tìm theo nội dung).
 */
export function BankToolbar({
  filter,
  searchText,
  onDomainChange,
  onDifficultyChange,
  onSearchChange,
  onClear,
  canClear,
}: BankToolbarProps) {
  const searchId = useId()
  return (
    <div role="group" aria-label="Bộ lọc ngân hàng câu hỏi" className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div className="relative min-w-0 flex-1">
          <label htmlFor={searchId} className="sr-only">
            Tìm trong nội dung
          </label>
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-content-subtle"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            id={searchId}
            type="search"
            placeholder="Tìm câu hỏi…"
            maxLength={BANK_SEARCH_MAX_LENGTH}
            value={searchText}
            onChange={(event) => onSearchChange(event.target.value)}
            className="h-12 w-full rounded-control border border-border-strong bg-surface pr-4 pl-12 text-base text-content transition placeholder:text-content-subtle focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none"
          />
        </div>
        <Button variant="ghost" onClick={onClear} disabled={!canClear} className="max-sm:min-h-11">
          Xoá lọc
        </Button>
      </div>
      <div className="flex flex-wrap gap-x-8 gap-y-3">
        <Segmented
          legend="Lĩnh vực"
          value={filter.domain}
          options={DOMAIN_OPTIONS}
          onChange={onDomainChange}
        />
        <Segmented
          legend="Độ khó"
          value={filter.difficulty}
          options={DIFFICULTY_OPTIONS}
          onChange={onDifficultyChange}
        />
      </div>
    </div>
  )
}
