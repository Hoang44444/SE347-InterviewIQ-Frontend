import { useId, useState, type InputHTMLAttributes } from 'react'

import { Field } from './Field'
import { CONTROL_BASE, CONTROL_INVALID } from './control-styles'

import { cn } from '@/utils/cn'

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="size-5" aria-hidden>
      <path
        d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="size-5" aria-hidden>
      <path
        d="M9.9 5.8A8.6 8.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-2.9 3.7M6.4 7.6A16 16 0 0 0 2.5 12S6 18.5 12 18.5c1.3 0 2.4-.3 3.4-.7"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 10a2.8 2.8 0 0 0 4 4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path d="M4 4l16 16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export interface PasswordInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'size' | 'type'
> {
  label?: string
  hint?: string
  error?: string
}

/**
 * Ô nhập mật khẩu kèm nút hiện/ẩn. Dùng cho MỌI ô mật khẩu (đăng nhập, đăng ký,
 * đổi, đặt lại) để chỗ nào cũng bật xem được, nhất là trên điện thoại nơi gõ sai
 * rất dễ mà không có cách nào kiểm lại.
 *
 * Mặc định vẫn là `type="password"`: chỉ hiện khi người dùng chủ động bấm, và
 * trạng thái hiện KHÔNG được nhớ sang lần sau.
 */
export function PasswordInput({
  label,
  hint,
  error,
  required,
  disabled,
  className,
  id,
  ...rest
}: PasswordInputProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const [isVisible, setIsVisible] = useState(false)

  return (
    <Field id={inputId} label={label} hint={hint} error={error} required={required}>
      <div className="relative">
        <input
          id={inputId}
          // Đổi type chứ không vẽ lại chữ: trình quản lý mật khẩu và tự điền vẫn nhận ra ô này.
          type={isVisible ? 'text' : 'password'}
          required={required}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          // pr-12 chừa chỗ cho nút, để mật khẩu dài không chui xuống dưới nút.
          className={cn(CONTROL_BASE, 'h-10 pr-12', error && CONTROL_INVALID, className)}
          {...rest}
        />

        <button
          type="button"
          onClick={() => setIsVisible((visible) => !visible)}
          disabled={disabled}
          // Nhãn đổi theo trạng thái nên không cần aria-pressed: hai thứ cùng lúc
          // khiến trình đọc màn hình đọc thừa.
          aria-label={`${isVisible ? 'Ẩn' : 'Hiện'} ${(label ?? 'mật khẩu').toLowerCase()}`}
          aria-controls={inputId}
          className={cn(
            'absolute inset-y-0 right-0 flex items-center rounded-control px-3',
            'text-content-subtle transition hover:text-content',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600',
            'disabled:cursor-not-allowed disabled:text-content-subtle disabled:hover:text-content-subtle',
          )}
        >
          {isVisible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
    </Field>
  )
}
