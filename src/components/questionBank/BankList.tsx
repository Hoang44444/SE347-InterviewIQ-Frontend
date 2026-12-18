import { DifficultyMark } from './DifficultyMark'

import { Skeleton } from '@/components/ui'
import { DOMAIN_LABEL } from '@/constants/interview'
import type { BankItem } from '@/types/questionBank'
import { cn } from '@/utils/cn'
import { formatDate } from '@/utils/format'

export interface BankListProps {
  items: BankItem[]
  selectedId: string
  onSelect: (item: BankItem) => void
}

/**
 * Danh sách gọn để chọn câu: mỗi câu hai dòng, dưới là lĩnh vực, độ khó, ngày. Cả dòng là một nút;
 * câu đang xem nền Mist và có vạch xanh đêm bên trái. Xoá không nằm ở đây mà ở khung đọc, để dòng
 * không phải gánh thêm nút và danh sách quét được bằng mắt.
 */
export function BankList({ items, selectedId, onSelect }: BankListProps) {
  return (
    <ul className="flex flex-col" aria-label="Danh sách câu hỏi">
      {items.map((item, index) => {
        const isSelected = item.id === selectedId
        return (
          <li
            key={item.id}
            className={cn(
              'animate-rise-in border-b border-border first:border-t',
              index < 6 && STAGGER[index],
            )}
          >
            <button
              type="button"
              aria-current={isSelected || undefined}
              onClick={() => onSelect(item)}
              className={cn(
                'relative flex w-full flex-col gap-2 px-4 py-4 text-left transition-colors md:px-6',
                'hover:bg-surface-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600',
                isSelected && 'bg-surface-sunken hover:bg-surface-sunken',
              )}
            >
              {isSelected && (
                <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-brand-600" />
              )}
              <span
                className={cn(
                  'line-clamp-2 text-base leading-snug text-pretty wrap-anywhere text-content',
                  isSelected ? 'font-semibold' : 'font-medium',
                )}
              >
                {item.content}
              </span>
              <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-content-muted">
                <span>{DOMAIN_LABEL[item.domain]}</span>
                <DifficultyMark difficulty={item.difficulty} />
                <span className="tabular-nums">{formatDate(item.createdAt)}</span>
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/** Class đầy đủ để Tailwind nhìn thấy; sáu dòng đầu nổi lên lần lượt, các dòng sau hiện ngay. */
const STAGGER = ['stagger-1', 'stagger-2', 'stagger-3', 'stagger-4', 'stagger-5', 'stagger-6']

/** Khung giữ chỗ đúng hình khung đọc và danh sách, để trang hiện ra không làm bố cục giật. */
export function BankListSkeleton() {
  return (
    <div
      role="status"
      aria-busy
      aria-label="Đang tải ngân hàng câu hỏi"
      className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12"
    >
      <Skeleton className="h-72 rounded-panel lg:h-96" />
      <div className="flex flex-col">
        {[0, 1, 2, 3, 4].map((index) => (
          <div key={index} className="flex flex-col gap-2 border-b border-border px-4 py-4 md:px-6">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-1/3" />
          </div>
        ))}
      </div>
    </div>
  )
}
