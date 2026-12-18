import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { PasswordInput } from './PasswordInput'

/*
 * Nút hiện/ẩn chỉ đổi thuộc tính type của ô nhập. Làm vậy để trình quản lý mật
 * khẩu vẫn nhận ra ô này, khác với cách tự vẽ lại chữ bằng một ô text thường.
 */

test('mặc định là ô mật khẩu, bấm nút thì hiện chữ rồi bấm lại thì ẩn', () => {
  render(<PasswordInput label="Mật khẩu" defaultValue="Str0ngPass!" />)

  const input = screen.getByLabelText('Mật khẩu')
  expect(input).toHaveAttribute('type', 'password')

  fireEvent.click(screen.getByRole('button', { name: 'Hiện mật khẩu' }))
  expect(input).toHaveAttribute('type', 'text')

  fireEvent.click(screen.getByRole('button', { name: 'Ẩn mật khẩu' }))
  expect(input).toHaveAttribute('type', 'password')
})

test('giữ nguyên giá trị đang gõ khi bật tắt', () => {
  render(<PasswordInput label="Mật khẩu" defaultValue="" />)

  const input = screen.getByLabelText('Mật khẩu')
  fireEvent.change(input, { target: { value: 'Str0ngPass!' } })
  fireEvent.click(screen.getByRole('button', { name: 'Hiện mật khẩu' }))

  expect(input).toHaveValue('Str0ngPass!')
})

test('nhãn nút đi theo nhãn của ô, để ba ô trên cùng một form không trùng tên', () => {
  render(
    <>
      <PasswordInput label="Mật khẩu hiện tại" />
      <PasswordInput label="Mật khẩu mới" />
    </>,
  )

  expect(screen.getByRole('button', { name: 'Hiện mật khẩu hiện tại' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Hiện mật khẩu mới' })).toBeInTheDocument()
})

test('nút trỏ tới đúng ô nhập mà nó điều khiển', () => {
  render(<PasswordInput id="doi-mat-khau" label="Mật khẩu mới" />)

  expect(screen.getByRole('button', { name: 'Hiện mật khẩu mới' })).toHaveAttribute(
    'aria-controls',
    'doi-mat-khau',
  )
})

test('ô bị khoá thì nút cũng khoá theo', () => {
  render(<PasswordInput label="Mật khẩu" disabled />)

  expect(screen.getByRole('button', { name: 'Hiện mật khẩu' })).toBeDisabled()
})

test('vẫn báo lỗi như ô nhập thường', () => {
  render(<PasswordInput label="Mật khẩu" error="Mật khẩu không đúng" />)

  expect(screen.getByRole('alert')).toHaveTextContent('Mật khẩu không đúng')
  expect(screen.getByLabelText('Mật khẩu')).toHaveAttribute('aria-invalid', 'true')
})

test('mỗi ô tự giữ trạng thái của mình, bật ô này không lộ ô kia', () => {
  render(
    <>
      <PasswordInput label="Mật khẩu hiện tại" />
      <PasswordInput label="Mật khẩu mới" />
    </>,
  )

  fireEvent.click(screen.getByRole('button', { name: 'Hiện mật khẩu mới' }))

  expect(screen.getByLabelText('Mật khẩu mới')).toHaveAttribute('type', 'text')
  expect(screen.getByLabelText('Mật khẩu hiện tại')).toHaveAttribute('type', 'password')
})
