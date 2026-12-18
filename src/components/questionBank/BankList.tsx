import { useEffect, useRef } from 'react'

import { DifficultyMark } from './DifficultyMark'

import { Skeleton } from '@/components/ui'
import { DOMAIN_LABEL } from '@/constants/interview'
import type { BankItem } from '@/types/questionBank'
import { cn } from '@/utils/cn'

/** Mỗi dòng cao đúng 4.5rem (h-18) để dải chọn trượt theo `chỉ số x 4.5rem` mà không cần đo. */
const ROW_REM = 4.5
const ROW_PX = ROW_REM * 16

export interface BankListProps {
  items: BankItem[]
  selectedId: string
  onSelect: (item: BankItem) => void
}

/**
 * Danh sách gọn để chọn câu: số thứ tự trong vòng tròn, câu hỏi hai dòng, lĩnh vực và độ khó bên
 * phải. Dải chọn (nền xanh nhạt bo tròn) là một phần tử riêng trượt giữa các dòng, nên đổi câu
 * bằng phím hay bằng nút đều thấy nó chạy theo. Từ lg danh sách tự cuộn trong khung chiều cao cố
 * định và luôn giữ dòng đang chọn trong tầm nhìn.
 */
export function BankList({ items, selectedId, onSelect }: BankListProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const selectedIndex = Math.max(
    0,
    items.findIndex((item) => item.id === selectedId),
  )

  useEffect(() => {
    const box = scrollRef.current
    if (!box?.scrollTo) return
    const top = selectedIndex * ROW_PX
    if (top < box.scrollTop) box.scrollTo({ top, behavior: 'smooth' })
    else if (top + ROW_PX > box.scrollTop + box.clientHeight) {
      box.scrollTo({ top: top + ROW_PX - box.clientHeight, behavior: 'smooth' })
    }
  }, [selectedIndex])

  return (
    <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <ul className="relative" aria-label="Danh sách câu hỏi">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-18 rounded-panel bg-brand-50 transition-transform duration-300 ease-out"
          style={{ transform: `translateY(${selectedIndex * ROW_REM}rem)` }}
        />
        {items.map((item, index) => {
          const isSelected = item.id === selectedId
          return (
            <li key={item.id} className="relative h-18">
              <button
                type="button"
                aria-current={isSelected || undefined}
                onClick={() => onSelect(item)}
                className={cn(
                  'flex size-full items-center gap-4 rounded-panel px-4 text-left transition-colors',
                  !isSelected && 'hover:bg-surface-muted',
                  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold tabular-nums transition-colors duration-300',
                    isSelected
                      ? 'bg-brand-600 text-white'
                      : 'bg-surface-sunken text-content-subtle',
                  )}
                >
                  {index + 1}
                </span>
                <span
                  className={cn(
                    'line-clamp-2 min-w-0 flex-1 text-sm leading-snug text-pretty wrap-anywhere text-content',
                    isSelected ? 'font-semibold' : 'font-normal',
                  )}
                >
                  {item.content}
                </span>
                <span className="flex w-24 shrink-0 flex-col items-start gap-1 text-xs leading-tight text-content-muted max-sm:hidden">
                  <span>{DOMAIN_LABEL[item.domain]}</span>
                  <DifficultyMark difficulty={item.difficulty} />
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** Khung giữ chỗ đúng hình khung đọc và danh sách, để trang hiện ra không làm bố cục giật. */
export function BankListSkeleton() {
  return (
    <div
      role="status"
      aria-busy
      aria-label="Đang tải ngân hàng câu hỏi"
      className="grid gap-8 lg:h-[calc(100dvh-var(--bank-chrome)-5rem)] lg:min-h-80 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12"
    >
      <Skeleton className="h-72 rounded-sheet lg:h-full" />
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-11 w-96 max-w-full rounded-full" />
          <Skeleton className="h-11 w-72 max-w-full rounded-full" />
        </div>
        <div className="flex flex-col">
          {[0, 1, 2, 3, 4].map((index) => (
            <div key={index} className="flex h-18 items-center gap-4 px-4">
              <Skeleton className="size-8 rounded-full" />
              <Skeleton className="h-8 flex-1" />
              <Skeleton className="h-8 w-24 max-sm:hidden" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
