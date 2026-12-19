import { useId } from 'react'

import { cn } from '@/utils/cn'

export interface SegmentedOption<T extends string> {
  value: T | ''
  label: string
}

export interface SegmentedProps<T extends string> {
  /** Tên nhóm cho trình đọc màn hình; không hiện ra vì các mục đã tự nói lên nhóm. */
  legend: string
  value: T | ''
  options: SegmentedOption<T>[]
  onChange: (value: T | '') => void
}

/**
 * Nhóm chọn một trong vài mục, bấm một lần là xong. Dựng từ radio thật nên mũi tên và Tab đúng
 * như trình duyệt. Các mục nằm chung một rãnh bo tròn; mục đang chọn nổi lên thành nền trắng.
 * Nhiều mục quá thì rãnh cuộn ngang chứ không xuống dòng.
 */
export function Segmented<T extends string>({
  legend,
  value,
  options,
  onChange,
}: SegmentedProps<T>) {
  const name = useId()
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{legend}</legend>
      <div
        role="radiogroup"
        aria-label={legend}
        className="scrollbar-none inline-flex max-w-full gap-0.5 overflow-x-auto overscroll-x-contain rounded-full bg-surface-sunken p-1"
      >
        {options.map((option) => (
          <label key={option.value || 'all'} className="relative shrink-0 cursor-pointer">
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
                'inline-flex h-9 items-center rounded-full px-3 text-sm font-medium whitespace-nowrap transition max-sm:min-h-11 sm:px-4',
                'text-content-muted hover:text-content',
                'peer-checked:bg-surface peer-checked:font-semibold peer-checked:text-content peer-checked:shadow-card',
                'peer-focus-visible:outline-2 peer-focus-visible:-outline-offset-2 peer-focus-visible:outline-brand-600',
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
