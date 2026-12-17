// Ô mã xác nhận dựa trên Lucian UX/UI Prompt #406 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#406
import { useId, useState, type ChangeEvent, type Ref, type SyntheticEvent } from 'react'

import { OTP_LENGTH } from '@/constants/auth'
import { cn } from '@/utils/cn'

/**
 * - idle     : đang chờ nhập
 * - checking : đang gửi mã lên kiểm tra, các ô nhấp nhô như sóng
 * - verified : mã đúng, sáu ô gom lại thành một dấu tick
 */
export type OtpInputStatus = 'idle' | 'checking' | 'verified'

export interface OtpInputProps {
  value: string
  onChange: (value: string) => void
  /** Nhãn cho trình đọc màn hình; trên giao diện đã có đoạn mô tả riêng. */
  label: string
  /** Mỗi lần có lỗi mới, hàng ô rung lên một lần. */
  error?: string
  disabled?: boolean
  autoFocus?: boolean
  status?: OtpInputStatus
  ref?: Ref<HTMLInputElement>
}

/** Khi gom lại, mỗi ô dịch một bước = bề ngang chính nó + khoảng cách gap-2 (8px). */
const MIDDLE = (OTP_LENGTH - 1) / 2

const SPRING = 'cubic-bezier(0.34, 1.45, 0.64, 1)'

/** Ô ở rìa gom vào sau ô ở giữa, mỗi bậc trễ 35ms. */
function boxTransition(index: number) {
  const delay = Math.abs(MIDDLE - index) * 2 * 35
  return [
    'border-color 0.2s',
    'box-shadow 0.2s',
    'background-color 0.3s',
    `transform 0.55s ${SPRING} ${delay}ms`,
    `opacity 0.3s ${delay}ms`,
  ].join(', ')
}

/**
 * Ô nhập OTP trông như 6 ô rời nhưng bên dưới chỉ là MỘT thẻ input trong suốt
 * phủ lên trên. Nhờ vậy dán cả mã, tự điền mã từ email/SMS (one-time-code),
 * Backspace, bộ gõ tiếng Việt đều chạy đúng như ô nhập thường, và trình đọc
 * màn hình chỉ thấy một ô có nhãn thay vì 6 ô không tên.
 */
export function OtpInput({
  value,
  onChange,
  label,
  error,
  disabled = false,
  autoFocus,
  status = 'idle',
  ref,
}: OtpInputProps) {
  const id = useId()
  const [isFocused, setIsFocused] = useState(false)
  // Ô đang chờ nhập: ô trống đầu tiên, nhập đủ rồi thì dừng ở ô cuối.
  const activeIndex = Math.min(value.length, OTP_LENGTH - 1)

  // Lỗi mới xuất hiện thì đếm thêm một lần rung; đổi key để animation chạy lại từ đầu.
  const [previousError, setPreviousError] = useState(error)
  const [shakeCount, setShakeCount] = useState(0)
  if (error !== previousError) {
    setPreviousError(error)
    if (error) setShakeCount((count) => count + 1)
  }

  const isChecking = status === 'checking'
  const isVerified = status === 'verified'
  // Lúc đang kiểm tra hay đã đúng, ô bị khoá nhưng không xám đi: đó là trạng thái chờ, không phải tắt.
  const looksDisabled = disabled && status === 'idle'

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    // Dán cả câu "Mã của bạn: 012 345" vẫn lọc ra đúng 6 chữ số.
    onChange(event.target.value.replace(/\D/g, '').slice(0, OTP_LENGTH))
  }

  // Các ô chỉ là hình vẽ: bấm vào ô giữa không có nghĩa là chèn vào giữa,
  // nên con trỏ luôn được đẩy về cuối.
  function keepCaretAtEnd(event: SyntheticEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const end = input.value.length
    if (input.selectionStart !== end || input.selectionEnd !== end) {
      input.setSelectionRange(end, end)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>

      <div className="relative mx-auto w-full max-w-76">
        <div
          key={shakeCount}
          aria-hidden
          className={cn('flex gap-2', shakeCount > 0 && 'animate-otp-shake')}
        >
          {Array.from({ length: OTP_LENGTH }, (_, index) => {
            const digit = value[index]
            const isActive = isFocused && status === 'idle' && index === activeIndex

            return (
              <div
                key={index}
                className={cn(
                  'relative flex h-14 min-w-0 flex-1 items-center justify-center rounded-control border bg-surface',
                  'text-2xl font-semibold text-content tabular-nums',
                  digit
                    ? 'border-content-subtle'
                    : 'border-border-strong hover:border-content-subtle',
                  isActive && 'border-brand-500 ring-4 ring-brand-100',
                  error && 'border-danger-600 bg-danger-50',
                  looksDisabled && 'bg-surface-sunken text-content-subtle',
                  isChecking && 'animate-otp-wave',
                  isVerified && 'border-transparent bg-success-600 opacity-0',
                )}
                style={{
                  transition: boxTransition(index),
                  animationDelay: isChecking ? `${index * 70}ms` : undefined,
                  transform: isVerified
                    ? `translateX(calc(${MIDDLE - index} * (100% + 8px))) scale(0.35)`
                    : undefined,
                }}
              >
                {digit ? (
                  // key theo chữ số để mỗi số mới gõ vào đều bật lên lại.
                  <span
                    key={digit}
                    className={cn(
                      'animate-otp-pop transition-opacity duration-150',
                      isVerified && 'opacity-0',
                    )}
                  >
                    {digit}
                  </span>
                ) : (
                  isActive && <span className="h-6 w-px animate-pulse bg-content" />
                )}
              </div>
            )
          })}
        </div>

        <svg
          viewBox="0 0 60 60"
          aria-hidden
          className={cn(
            'pointer-events-none absolute top-1/2 left-1/2 size-15 -translate-x-1/2 -translate-y-1/2',
            isVerified ? 'scale-100 opacity-100' : 'scale-20 opacity-0',
          )}
          style={{ transition: `scale 0.6s ${SPRING} 0.18s, opacity 0.2s 0.18s` }}
        >
          <circle cx="30" cy="30" r="30" className="fill-success-600" />
          <path
            d="M18 30.5l8 8L42.5 22"
            pathLength={1}
            className="fill-none stroke-surface [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:3.4]"
            style={{
              strokeDasharray: 1,
              strokeDashoffset: isVerified ? 0 : 1,
              transition: 'stroke-dashoffset 0.45s cubic-bezier(0.2, 0.8, 0.2, 1) 0.45s',
            }}
          />
        </svg>

        <input
          ref={ref}
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          value={value}
          disabled={disabled}
          autoFocus={autoFocus}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={handleChange}
          onSelect={keepCaretAtEnd}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          // text-base (16px) để Safari trên iPhone không tự phóng to khi focus.
          className="absolute inset-0 size-full cursor-text text-base opacity-0 disabled:cursor-not-allowed"
        />
      </div>

      <p role="status" className="sr-only">
        {isVerified ? 'Mã đã được xác nhận' : ''}
      </p>

      {error && (
        <p id={`${id}-error`} role="alert" className="text-center text-sm text-danger-700">
          {error}
        </p>
      )}
    </div>
  )
}
