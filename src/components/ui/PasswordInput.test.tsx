import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { PasswordInput } from './PasswordInput'

test('hides the password by default and toggles visibility without losing the value', () => {
  render(<PasswordInput label="Mật khẩu" defaultValue="secret123" />)
  const input = screen.getByLabelText(/Mật khẩu/)
  expect(input).toHaveAttribute('type', 'password')

  fireEvent.click(screen.getByRole('button', { name: 'Hiện mật khẩu' }))
  expect(input).toHaveAttribute('type', 'text')
  expect(input).toHaveValue('secret123')
  expect(screen.getByRole('button', { name: 'Ẩn mật khẩu' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )

  fireEvent.click(screen.getByRole('button', { name: 'Ẩn mật khẩu' }))
  expect(input).toHaveAttribute('type', 'password')
})
