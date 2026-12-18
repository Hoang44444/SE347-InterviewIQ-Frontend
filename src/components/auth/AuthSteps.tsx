import { cn } from '@/utils/cn'

export interface AuthStepsProps {
  /** Tên các bước, hiện theo đúng thứ tự trong mảng. */
  steps: readonly string[]
  /** Bước đang làm, đếm từ 1. */
  current: number
  /** Nhãn cho trình đọc màn hình, ví dụ "Các bước đăng ký". */
  label: string
}

/**
 * Thanh tiến trình cho các luồng xác thực nhiều bước (đăng ký, quên mật khẩu):
 * cho người dùng biết trước còn mấy bước nữa mới xong.
 */
export function AuthSteps({ steps, current, label }: AuthStepsProps) {
  /*
   * Tên các bước khác chỉ hiện khi thanh đủ rộng, đo theo chính thanh (container query)
   * chứ không theo màn hình: tờ form luôn hẹp, ba tên bước không vừa một dòng trong đó.
   * Hai bước cần khoảng 20rem, ba bước cần khoảng 28rem.
   */
  const otherLabelsFit = steps.length > 2 ? '@md:not-sr-only' : '@xs:not-sr-only'

  return (
    <ol aria-label={label} className="@container flex items-center gap-3">
      {steps.map((stepLabel, index) => {
        const step = index + 1
        const isDone = step < current
        const isCurrent = step === current
        const isLast = step === steps.length

        return (
          <li
            key={stepLabel}
            aria-current={isCurrent ? 'step' : undefined}
            className={cn('flex items-center gap-2', !isLast && 'flex-1')}
          >
            <span
              className={cn(
                'flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                // Mực đêm như ô câu hỏi ở trang chủ; vàng để dành cho nút chính bên dưới.
                isCurrent && 'bg-brand-600 text-white',
                isDone && 'bg-brand-100 text-brand-700',
                !isCurrent && !isDone && 'bg-surface-sunken text-content-subtle ring-1 ring-border',
              )}
            >
              {isDone ? (
                <svg viewBox="0 0 20 20" fill="none" className="size-3.5" aria-hidden>
                  <path
                    d="M5 10.5l3.5 3.5L15 7"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                step
              )}
            </span>

            {/*
              Thiếu chỗ thì chỉ hiện tên bước đang làm để thanh không bị tràn. Tên các bước
              khác vẫn còn cho trình đọc màn hình (sr-only), không bị gỡ hẳn như hidden.
            */}
            <span
              className={cn(
                'text-xs font-medium whitespace-nowrap',
                isCurrent ? 'text-content' : cn('sr-only text-content-subtle', otherLabelsFit),
              )}
            >
              {stepLabel}
              {isDone && <span className="sr-only"> (đã xong)</span>}
            </span>

            {!isLast && (
              <span
                aria-hidden
                className={cn('h-px flex-1', isDone ? 'bg-brand-200' : 'bg-border')}
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}
