import { useId, type TextareaHTMLAttributes } from 'react'

import { Field } from './Field'
import { CONTROL_BASE, CONTROL_INVALID } from './control-styles'

import { cn } from '@/utils/cn'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  hint?: string
  error?: string
  /** Class cho khung bao (nhãn + ô nhập + mô tả), ví dụ flex-1 để ô nhập giãn theo chiều cao còn lại. */
  fieldClassName?: string
}

export function Textarea({
  label,
  hint,
  error,
  required,
  className,
  fieldClassName,
  id,
  ...rest
}: TextareaProps) {
  const autoId = useId()
  const textareaId = id ?? autoId

  return (
    <Field
      id={textareaId}
      label={label}
      hint={hint}
      error={error}
      required={required}
      className={fieldClassName}
    >
      <textarea
        id={textareaId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${textareaId}-error` : hint ? `${textareaId}-hint` : undefined}
        className={cn(CONTROL_BASE, 'min-h-24 py-2', error && CONTROL_INVALID, className)}
        {...rest}
      />
    </Field>
  )
}
