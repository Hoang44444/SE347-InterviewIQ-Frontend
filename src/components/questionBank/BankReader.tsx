import { DifficultyMark } from './DifficultyMark'

import { Button } from '@/components/ui'
import { DOMAIN_LABEL } from '@/constants/interview'
import type { BankItem } from '@/types/questionBank'
import { cn } from '@/utils/cn'
import { formatDate } from '@/utils/format'

export interface BankReaderProps {
  item: BankItem
  /** Vị trí của câu trong danh sách đang hiện, tính từ 1. */
  position: number
  total: number
  isDeleting: boolean
  isDeleteDisabled: boolean
  onDelete: (item: BankItem) => void
}

/**
 * Khung đọc: câu đang chọn, chữ lớn, trong khối xanh đêm duy nhất của màn hình. Câu dài thì hạ
 * cỡ chữ từng bậc để khối không phình ra. Từ lg khối dính khi cuộn, nên câu luôn ở trong tầm mắt
 * khi chọn câu khác ở danh sách bên cạnh.
 */
export function BankReader({
  item,
  position,
  total,
  isDeleting,
  isDeleteDisabled,
  onDelete,
}: BankReaderProps) {
  const sizeClass =
    item.content.length > 100
      ? 'text-2xl leading-snug'
      : item.content.length > 60
        ? 'text-3xl leading-tight'
        : 'text-3xl leading-tight md:text-4xl'
  return (
    <section
      id="bank-reader"
      aria-label="Câu đang chọn"
      className="animate-rise-in flex scroll-mt-20 flex-col justify-between gap-8 rounded-panel bg-brand-600 p-6 text-white md:p-8 lg:sticky lg:top-24 lg:min-h-96"
    >
      <div key={item.id} className="animate-menu-in flex flex-col gap-4">
        <p className="text-sm font-medium text-white/60 tabular-nums">
          Câu {position}
          <span aria-hidden> / {total}</span>
          <span className="sr-only"> trên {total} câu của trang này</span>
        </p>
        <p className={cn('font-bold tracking-tighter text-balance wrap-anywhere', sizeClass)}>
          {item.content}
        </p>
      </div>

      <div className="flex flex-col gap-4">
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
        <Button
          variant="ghost"
          className="-ml-4 self-start text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline-white max-sm:min-h-11"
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
