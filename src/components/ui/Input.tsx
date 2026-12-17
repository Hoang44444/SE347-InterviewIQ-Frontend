import { useId, useState, type InputHTMLAttributes } from 'react'

import { Field } from './Field'
import { CONTROL_BASE, CONTROL_INVALID } from './control-styles'

import { cn } from '@/utils/cn'

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string
  hint?: string
  error?: string
}

/** Mắt mở khi đang ẩn (bấm để hiện), mắt gạch chéo khi đang hiện (bấm để ẩn). */
function EyeIcon({ crossed }: { crossed: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="size-4.5 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.8]"
    >
      <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="2.75" />
      {crossed && <path d="M4 4l16 16" />}
    </svg>
  )
}

export function Input({ label, hint, error, required, className, id, type, ...rest }: InputProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const [isRevealed, setIsRevealed] = useState(false)
  const isPassword = type === 'password'

  const input = (
    <input
      id={inputId}
      type={isPassword && isRevealed ? 'text' : type}
      required={required}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
      className={cn(
        CONTROL_BASE,
        'h-10',
        isPassword && 'pr-12',
        error && CONTROL_INVALID,
        className,
      )}
      {...rest}
    />
  )

  return (
    <Field id={inputId} label={label} hint={hint} error={error} required={required}>
      {isPassword ? (
        <div className="relative">
          {input}
          <button
            type="button"
            onClick={() => setIsRevealed((value) => !value)}
            aria-label={isRevealed ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            aria-pressed={isRevealed}
            aria-controls={inputId}
            disabled={rest.disabled}
            className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-control text-content-subtle transition hover:text-content focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <EyeIcon crossed={isRevealed} />
          </button>
        </div>
      ) : (
        input
      )}
    </Field>
  )
}
