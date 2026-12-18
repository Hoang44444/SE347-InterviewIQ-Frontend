import { useEffect, useState } from 'react'

import { DifficultyMark } from './DifficultyMark'

import { Button } from '@/components/ui'
import { DOMAIN_LABEL } from '@/constants/interview'
import type { BankItem } from '@/types/questionBank'
import { cn } from '@/utils/cn'
import { formatDate } from '@/utils/format'

/** Thời gian câu cũ trượt ra, khớp với `--animate-swap-out-*` trong tokens.css. */
const SWAP_OUT_MS = 260

export interface BankReaderProps {
  item: BankItem
  /** Vị trí của câu trong danh sách đang hiện, tính từ 1. */
  position: number
  total: number
  /** `next` là sang câu sau (nội dung đi lên), `prev` là về câu trước (đi xuống). */
  direction: 'next' | 'prev'
  isDeleting: boolean
  isDeleteDisabled: boolean
  onDelete: (item: BankItem) => void
  onStep: (delta: 1 | -1) => void
}

function ArrowIcon({ direction }: { direction: 'up' | 'down' }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('size-5', direction === 'up' && 'rotate-180')}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

/** Một lớp nội dung của khung đọc: câu hỏi ở trên, thông tin ở dưới. */
function Slide({ item }: { item: BankItem }) {
  const sizeClass =
    item.content.length > 100
      ? 'text-2xl leading-snug'
      : item.content.length > 60
        ? 'text-3xl leading-tight'
        : 'text-3xl leading-tight md:text-4xl'
  return (
    <div className="flex h-full flex-col justify-between gap-6">
      <p className={cn('font-bold tracking-tighter text-balance wrap-anywhere', sizeClass)}>
        {item.content}
      </p>
      <dl className="grid grid-cols-2 gap-4 border-t border-white/15 pt-4 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-white/60">Lĩnh vực</dt>
          <dd className="mt-1 font-medium">{DOMAIN_LABEL[item.domain]}</dd>
        </div>
        <div>
          <dt className="text-white/60">Độ khó</dt>
          <dd className="mt-1 font-medium">
            <DifficultyMark difficulty={item.difficulty} tone="ink" />
          </dd>
        </div>
        <div>
          <dt className="text-white/60">Ngày lưu</dt>
          <dd className="mt-1 font-medium tabular-nums">{formatDate(item.createdAt)}</dd>
        </div>
      </dl>
    </div>
  )
}

/**
 * Khung đọc: câu đang chọn, chữ lớn, trong khối xanh đêm duy nhất của màn hình. Đổi câu thì câu
 * cũ trượt ra và câu mới trượt vào cùng một hướng, nên đi tới đi lui cảm giác như lật một chồng
 * thẻ. Hai lớp xếp chồng trong cùng một ô lưới, câu cũ gỡ đi sau khi trượt xong. Thanh tiến độ
 * và số thứ tự luôn ở yên, chỉ thanh tiến độ dài ra hoặc ngắn lại.
 */
export function BankReader({
  item,
  position,
  total,
  direction,
  isDeleting,
  isDeleteDisabled,
  onDelete,
  onStep,
}: BankReaderProps) {
  // Điều chỉnh state ngay lúc render (không dùng effect): thấy id đổi thì giữ câu cũ lại làm lớp rời đi.
  const [shown, setShown] = useState(item)
  const [leaving, setLeaving] = useState<BankItem | null>(null)
  if (shown.id !== item.id) {
    setLeaving(shown)
    setShown(item)
  }

  useEffect(() => {
    if (!leaving) return
    const timer = window.setTimeout(() => setLeaving(null), SWAP_OUT_MS)
    return () => window.clearTimeout(timer)
  }, [leaving])

  const percent = total > 0 ? (position / total) * 100 : 0

  return (
    <section
      id="bank-reader"
      aria-label="Câu đang chọn"
      className="animate-rise-in flex scroll-mt-20 flex-col gap-6 overflow-hidden rounded-panel bg-brand-600 p-6 text-white max-lg:min-h-96 md:p-8 lg:h-full"
    >
      <div className="flex items-center gap-4">
        <p className="shrink-0 text-sm font-medium text-white/60 tabular-nums">
          Câu {position}
          <span aria-hidden> / {total}</span>
          <span className="sr-only"> trên {total} câu của trang này</span>
        </p>
        <div aria-hidden className="h-1 flex-1 overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-white transition-[width] duration-500 ease-out"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      {/* Hai lớp cùng một ô lưới: chiều cao là của lớp cao hơn, không nhảy khi đổi câu. */}
      <div aria-live="polite" className="grid min-h-0 flex-1 grid-cols-1 grid-rows-1">
        {leaving && (
          <div
            aria-hidden
            key={`out-${leaving.id}`}
            className={cn(
              'pointer-events-none col-start-1 row-start-1',
              direction === 'next' ? 'animate-swap-out-next' : 'animate-swap-out-prev',
            )}
          >
            <Slide item={leaving} />
          </div>
        )}
        <div
          key={`in-${item.id}`}
          className={cn(
            'col-start-1 row-start-1',
            leaving && (direction === 'next' ? 'animate-swap-in-next' : 'animate-swap-in-prev'),
          )}
        >
          <Slide item={item} />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Câu trước"
            aria-keyshortcuts="ArrowUp"
            title="Câu trước (phím ↑)"
            disabled={position <= 1}
            onClick={() => onStep(-1)}
            className="inline-flex size-11 items-center justify-center rounded-full text-white ring-1 ring-white/30 transition ring-inset enabled:hover:bg-white/10 enabled:active:scale-[0.94] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ArrowIcon direction="up" />
          </button>
          <button
            type="button"
            aria-label="Câu sau"
            aria-keyshortcuts="ArrowDown"
            title="Câu sau (phím ↓)"
            disabled={position >= total}
            onClick={() => onStep(1)}
            className="inline-flex size-11 items-center justify-center rounded-full text-white ring-1 ring-white/30 transition ring-inset enabled:hover:bg-white/10 enabled:active:scale-[0.94] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ArrowIcon direction="down" />
          </button>
        </div>
        <Button
          variant="ghost"
          className="-mr-4 whitespace-nowrap text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline-white max-sm:min-h-11"
          onClick={() => onDelete(item)}
          disabled={isDeleteDisabled}
          isLoading={isDeleting}
          aria-label={`Xoá câu: ${item.content}`}
        >
          Xoá khỏi ngân hàng
        </Button>
      </div>
    </section>
  )
}
