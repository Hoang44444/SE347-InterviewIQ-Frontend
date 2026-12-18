import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'

import { cn } from '@/utils/cn'

export interface TabItem<Id extends string = string> {
  id: Id
  label: string
  /** Dấu nhỏ cạnh nhãn, ví dụ số cảnh báo. Đọc to cùng nhãn nên không phải tín hiệu bằng màu. */
  badge?: ReactNode
}

export interface TabsProps<Id extends string = string> {
  tabs: readonly TabItem<Id>[]
  value: Id
  onChange: (id: Id) => void
  /** Tiền tố id để nối tab với vùng nội dung: `${idPrefix}-tab-x`, `${idPrefix}-panel-x`. */
  idPrefix: string
  ariaLabel: string
  className?: string
}

/**
 * Hàng tab kích hoạt ngay khi chọn (không cần Enter). Mũi tên trái/phải, Home và End chuyển tab,
 * chỉ tab đang chọn nằm trong thứ tự Tab của bàn phím. Gạch chân trượt sang tab mới bằng
 * transform; người dùng bật giảm chuyển động thì nó nhảy thẳng (xử lý ở index.css).
 */
export function Tabs<Id extends string>({
  tabs,
  value,
  onChange,
  idPrefix,
  ariaLabel,
  className,
}: TabsProps<Id>) {
  const listRef = useRef<HTMLDivElement>(null)
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null)

  const measure = useCallback(() => {
    const active = listRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')
    if (active) setIndicator({ left: active.offsetLeft, width: active.offsetWidth })
  }, [])

  useLayoutEffect(() => {
    measure()
    const list = listRef.current
    if (!list || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    return () => observer.disconnect()
  }, [measure, value, tabs])

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = tabs.findIndex((tab) => tab.id === value)
    let next = -1
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length
    else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = tabs.length - 1
    if (next < 0) return

    event.preventDefault()
    onChange(tabs[next].id)
    listRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus()
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={cn('relative flex gap-1 border-b border-border', className)}
    >
      {tabs.map((tab) => {
        const selected = tab.id === value
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${tab.id}`}
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel-${tab.id}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            className={cn(
              'inline-flex min-h-11 items-center gap-2 rounded-t-control px-4 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600',
              selected
                ? 'text-content'
                : 'text-content-muted hover:bg-surface-sunken hover:text-content',
            )}
          >
            {tab.label}
            {/* Khoảng trắng chỉ để tên truy cập đọc "Thông tin 2 cảnh báo" chứ không dính liền. */}
            {tab.badge && ' '}
            {tab.badge}
          </button>
        )
      })}

      {indicator && (
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-0 h-0.5 rounded-full bg-brand-600 transition-[transform,width] duration-300 ease-out"
          style={{ width: indicator.width, transform: `translateX(${indicator.left}px)` }}
        />
      )}
    </div>
  )
}
