import type { ReactNode } from 'react'

import { cn } from '@/utils/cn'

const AFTER_CREATE_STEPS = [
  'Sinh câu hỏi từ CV của bạn',
  'Kiểm tra camera và micro',
  'Trả lời trước camera, nhận điểm',
] as const

function StatusMark({ done }: { done: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex size-6 shrink-0 items-center justify-center rounded-full transition-colors duration-200',
        done ? 'bg-white text-brand-950' : 'ring-1 ring-white/30 ring-inset',
      )}
    >
      {done && (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-pop-in size-3"
        >
          <polyline points="5 12.5 10 17.5 19 7.5" />
        </svg>
      )}
    </span>
  )
}

function TicketRow({
  label,
  value,
  done,
  isPlaceholder,
}: {
  label: string
  value: string
  done: boolean
  isPlaceholder: boolean
}) {
  return (
    <div className="flex items-center gap-3 py-3">
      <StatusMark done={done} />
      <dt className="w-24 shrink-0 text-sm text-white/60">{label}</dt>
      <dd
        className={cn(
          'min-w-0 flex-1 truncate text-sm font-medium',
          isPlaceholder ? 'text-white/60' : 'text-white',
        )}
        title={isPlaceholder ? undefined : value}
      >
        {value}
      </dd>
    </div>
  )
}

export interface RoomTicketProps {
  title: string
  cvName?: string
  jdLength: number
  /** Nút gửi và liên kết huỷ nằm cuối phiếu, để một khối mang cả "xem lại" lẫn "bấm tạo". */
  actions: ReactNode
}

/**
 * Phiếu phòng: khối xanh đêm duy nhất của trang tạo phòng. Nó dựng lại buổi phỏng vấn
 * ngay khi người dùng gõ, nên trước khi bấm tạo họ đã thấy phòng của mình trông ra sao.
 */
export function RoomTicket({ title, cvName, jdLength, actions }: RoomTicketProps) {
  const trimmedTitle = title.trim()
  const hasCv = Boolean(cvName)
  const hasTitle = trimmedTitle.length > 0
  const hasJd = jdLength > 0
  const requiredDone = Number(hasCv) + Number(hasTitle)

  return (
    <aside
      aria-label="Xem trước phòng phỏng vấn"
      className="animate-rise-in stagger-2 relative flex flex-col overflow-hidden rounded-panel bg-brand-950 p-6 text-white md:p-8"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold tracking-wide text-white/60 uppercase">Phòng của bạn</p>
        <p className="text-sm text-white/60 tabular-nums">{requiredDone}/2 mục bắt buộc</p>
      </div>

      <div aria-hidden className="mt-3 flex gap-1">
        {[hasCv, hasTitle, hasJd].map((isDone, index) => (
          <span key={index} className="h-1 flex-1 overflow-hidden rounded-full bg-white/15">
            <span
              className={cn(
                'block h-full origin-left rounded-full bg-white transition-transform duration-500 ease-out-soft',
                isDone ? 'scale-x-100' : 'scale-x-0',
              )}
            />
          </span>
        ))}
      </div>

      <h2
        className={cn(
          'mt-8 line-clamp-3 min-h-28 text-3xl font-bold tracking-tighter text-balance wrap-anywhere',
          !hasTitle && 'text-white/60',
        )}
      >
        {hasTitle ? trimmedTitle : 'Tên buổi phỏng vấn'}
      </h2>

      {/* Đường cắt của tấm phiếu: hai khuyết tròn ăn vào mép khối. */}
      <div aria-hidden className="relative -mx-6 my-6 md:-mx-8">
        <div className="border-t border-dashed border-white/25" />
        <span className="absolute top-1/2 -left-2 size-4 -translate-y-1/2 rounded-full bg-surface" />
        <span className="absolute top-1/2 -right-2 size-4 -translate-y-1/2 rounded-full bg-surface" />
      </div>

      <dl className="divide-y divide-white/15">
        <TicketRow label="CV" value={cvName ?? 'Chưa chọn'} done={hasCv} isPlaceholder={!hasCv} />
        <TicketRow
          label="Tên buổi"
          value={hasTitle ? `${trimmedTitle.length}/255 ký tự` : 'Chưa đặt'}
          done={hasTitle}
          isPlaceholder={!hasTitle}
        />
        <TicketRow
          label="Mô tả JD"
          value={
            hasJd ? `${jdLength.toLocaleString('vi-VN')} ký tự` : 'Bỏ qua, câu hỏi bám theo CV'
          }
          done={hasJd}
          isPlaceholder={!hasJd}
        />
      </dl>

      <div className="mt-6 border-t border-white/15 pt-6">
        <p className="text-sm font-semibold text-white/80">Sau khi tạo phòng</p>
        <ol className="mt-3 flex flex-col gap-2">
          {AFTER_CREATE_STEPS.map((step, index) => (
            <li key={step} className="flex items-center gap-3 text-sm text-white/80">
              <span
                aria-hidden
                className="flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white/80 ring-1 ring-white/30 ring-inset tabular-nums"
              >
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-8 flex flex-col items-stretch gap-3">{actions}</div>
    </aside>
  )
}
