import { useEffect, useState } from 'react'

import { DifficultyMark } from './DifficultyMark'
import { ProgressRing } from './ProgressRing'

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

function TrashIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      <path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
    </svg>
  )
}

const stepButtonClass =
  'inline-flex size-12 items-center justify-center rounded-full transition enabled:active:scale-[0.94] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600'

/** Một lớp nội dung của khung đọc: câu hỏi ở trên, thông tin ở dưới. */
function Slide({ item }: { item: BankItem }) {
  const sizeClass =
    item.content.length > 180
      ? 'text-xl leading-snug'
      : item.content.length > 100
        ? 'text-2xl leading-snug'
        : item.content.length > 60
          ? 'text-2xl leading-snug md:text-3xl md:leading-tight'
          : 'text-3xl leading-tight md:text-4xl'
  return (
    <div className="flex h-full flex-col gap-6">
      {/* Khung có chiều cao cố định trên màn lớn: câu quá dài thì cuộn trong vùng này, không đè lên hàng nút. */}
      <div className="scrollbar-soft min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <p
          className={cn(
            'font-semibold tracking-tight text-pretty wrap-anywhere text-brand-600',
            sizeClass,
          )}
        >
          {item.content}
        </p>
      </div>
      {/* Nhãn chỉ dành cho trình đọc màn hình: chip đã đủ rõ với mắt. */}
      <dl className="flex shrink-0 flex-wrap gap-2 text-sm font-medium text-content">
        <div className="flex h-9 items-center rounded-full bg-surface px-4">
          <dt className="sr-only">Lĩnh vực</dt>
          <dd>{DOMAIN_LABEL[item.domain]}</dd>
        </div>
        <div className="flex h-9 items-center rounded-full bg-surface px-4">
          <dt className="sr-only">Độ khó</dt>
          <dd>
            <DifficultyMark difficulty={item.difficulty} />
          </dd>
        </div>
        <div className="flex h-9 items-center rounded-full bg-surface px-4">
          <dt className="sr-only">Ngày lưu</dt>
          <dd className="tabular-nums">{formatDate(item.createdAt)}</dd>
        </div>
      </dl>
    </div>
  )
}

/**
 * Khung đọc: câu đang chọn, chữ lớn, trên một thẻ nền xanh nhạt bo tròn. Đổi câu thì câu cũ
 * trượt ra và câu mới trượt vào cùng một hướng, nên đi tới đi lui cảm giác như lật một chồng
 * thẻ. Hai lớp xếp chồng trong cùng một ô lưới, câu cũ gỡ đi sau khi trượt xong. Vòng tiến độ
 * và số thứ tự luôn ở yên, chỉ vòng tiến độ đầy thêm hoặc vơi đi.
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

  return (
    <section
      id="bank-reader"
      aria-label="Câu đang chọn"
      className="animate-rise-in flex scroll-mt-20 flex-col gap-6 overflow-hidden rounded-sheet bg-brand-50 p-6 text-content max-lg:min-h-96 md:p-8 lg:h-full"
    >
      <div className="flex items-center gap-3">
        <ProgressRing value={total > 0 ? position / total : 0} />
        <p className="text-sm text-content-muted tabular-nums">
          Câu <span className="font-semibold text-content">{position}</span>
          <span aria-hidden> / {total}</span>
          <span className="sr-only"> trên {total} câu của trang này</span>
        </p>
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
            className={cn(
              stepButtonClass,
              'bg-surface text-content-muted enabled:hover:text-content',
            )}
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
            className={cn(stepButtonClass, 'bg-brand-600 text-white enabled:hover:bg-brand-500')}
          >
            <ArrowIcon direction="down" />
          </button>
        </div>
        <Button
          variant="ghost"
          className="-mr-3 rounded-full whitespace-nowrap text-content-muted hover:bg-surface hover:text-danger-700 max-sm:min-h-11"
          onClick={() => onDelete(item)}
          disabled={isDeleteDisabled}
          isLoading={isDeleting}
          aria-label={`Xoá câu: ${item.content}`}
          leftIcon={<TrashIcon />}
        >
          Xoá khỏi ngân hàng
        </Button>
      </div>
    </section>
  )
}
