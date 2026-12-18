import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { expect, test, vi } from 'vitest'

import { OtpInput, type OtpInputStatus } from './OtpInput'

function Harness({
  onChange,
  error,
  status,
}: {
  onChange?: (value: string) => void
  error?: string
  status?: OtpInputStatus
}) {
  const [value, setValue] = useState('')
  return (
    <OtpInput
      label="Mã xác nhận 6 số"
      value={value}
      onChange={(next) => {
        setValue(next)
        onChange?.(next)
      }}
      error={error}
      status={status}
    />
  )
}

test('dán cả câu vẫn lọc ra đúng 6 chữ số và hiện vào từng ô', () => {
  const onChange = vi.fn()
  render(<Harness onChange={onChange} />)
  const input = screen.getByLabelText('Mã xác nhận 6 số')

  fireEvent.change(input, { target: { value: 'Mã của bạn: 482 915 nhé' } })

  expect(onChange).toHaveBeenLastCalledWith('482915')
  expect(input).toHaveValue('482915')
})

test('có lỗi thì báo cho trình đọc màn hình và đánh dấu ô không hợp lệ', () => {
  render(<Harness error="Mã không đúng hoặc đã hết hạn." />)

  expect(screen.getByRole('alert')).toHaveTextContent('Mã không đúng hoặc đã hết hạn.')
  expect(screen.getByLabelText('Mã xác nhận 6 số')).toHaveAttribute('aria-invalid', 'true')
})

test('mã đúng thì thông báo đã xác nhận', () => {
  render(<Harness status="verified" />)

  expect(screen.getByRole('status')).toHaveTextContent('Mã đã được xác nhận')
})
