import { useId, type InputHTMLAttributes, type ReactNode } from 'react'

import { Field } from './Field'
import { CONTROL_BASE, CONTROL_INVALID } from './control-styles'

import { cn } from '@/utils/cn'

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string
  hint?: string
  error?: string
  /** Phần đặt đè ở mép phải ô nhập, ví dụ nút hiện/ẩn mật khẩu. */
  endAdornment?: ReactNode
}

export function Input({
  label,
  hint,
  error,
  required,
  endAdornment,
  className,
  id,
  ...rest
}: InputProps) {
  const autoId = useId()
  const inputId = id ?? autoId

  return (
    <Field id={inputId} label={label} hint={hint} error={error} required={required}>
      <div className="relative">
        <input
          id={inputId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          className={cn(
            CONTROL_BASE,
            'h-10',
            endAdornment && 'pr-(--space-2xl)',
            error && CONTROL_INVALID,
            className,
          )}
          {...rest}
        />
        {endAdornment && (
          <div className="absolute inset-y-0 right-0 flex items-center">{endAdornment}</div>
        )}
      </div>
    </Field>
  )
}
