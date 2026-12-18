import type { ChangeEvent } from 'react'

import { PasswordChecklist } from './PasswordChecklist'

import { PasswordInput } from '@/components/ui'

export interface PasswordFieldProps {
  id: string
  label: string
  value: string
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  error?: string
  /** Tô đỏ luật chưa đạt; bật sau khi bấm gửi hoặc khi backend trả 400. */
  showUnmet?: boolean
  autoFocus?: boolean
  disabled?: boolean
}

/**
 * Ô nhập mật khẩu MỚI: ô nhập kèm checklist luật ngay dưới. Dùng ở cả ba form
 * (đăng ký, đặt lại, đổi mật khẩu) nên ba nơi không thể lệch luật hay lệch cách
 * báo lỗi.
 *
 * Ô mật khẩu ĐANG DÙNG (đăng nhập, currentPassword) thì dùng Input thường:
 * mật khẩu cũ có thể không đạt luật mới nhưng vẫn phải nhập được.
 */
export function PasswordField({
  id,
  label,
  value,
  onChange,
  error,
  showUnmet,
  autoFocus,
  disabled,
}: PasswordFieldProps) {
  const checklistId = `${id}-rules`

  return (
    <div className="flex flex-col gap-2">
      <PasswordInput
        id={id}
        label={label}
        autoComplete="new-password"
        required
        value={value}
        onChange={onChange}
        error={error}
        autoFocus={autoFocus}
        disabled={disabled}
        // Ghi đè aria-describedby của Input để trình đọc màn hình thấy cả
        // checklist, không chỉ câu lỗi.
        aria-describedby={error ? `${id}-error ${checklistId}` : checklistId}
      />
      <PasswordChecklist id={checklistId} password={value} showUnmet={showUnmet} />
    </div>
  )
}
