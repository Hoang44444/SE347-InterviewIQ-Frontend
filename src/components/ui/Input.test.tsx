import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { Input } from './Input'

test('ô mật khẩu có nút hiện/ẩn, bấm thì đổi kiểu ô và nhãn nút', () => {
  render(<Input label="Mật khẩu" type="password" />)
  const input = screen.getByLabelText('Mật khẩu')
  expect(input).toHaveAttribute('type', 'password')

  fireEvent.click(screen.getByRole('button', { name: 'Hiện mật khẩu' }))
  expect(input).toHaveAttribute('type', 'text')

  const hide = screen.getByRole('button', { name: 'Ẩn mật khẩu' })
  expect(hide).toHaveAttribute('aria-pressed', 'true')
  fireEvent.click(hide)
  expect(input).toHaveAttribute('type', 'password')
})

test('ô thường không có nút hiện/ẩn', () => {
  render(<Input label="Email" type="email" />)
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
})
