import { fireEvent, render, screen } from '@testing-library/react'
import type { InternalAxiosRequestConfig } from 'axios'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, expect, test } from 'vitest'

import { LoginPage } from './LoginPage'
import { RegisterPage } from './RegisterPage'

import { AuthProvider } from '@/contexts/AuthProvider'
import { ToastProvider } from '@/contexts/ToastProvider'
import { apiClient } from '@/services/apiClient'

/*
 * Luật mật khẩu mới chỉ áp cho mật khẩu MỚI. Hai nhóm test dưới đây chốt đúng
 * ranh giới đó: form đăng ký phải chặn mật khẩu yếu, còn form đăng nhập thì không
 * được chặn gì — tài khoản cũ có mật khẩu yếu vẫn phải vào được.
 */

/** JWT giả: FE không kiểm chữ ký, chỉ đọc claim sub và role ở phần payload. */
const accessToken = `header.${btoa(
  JSON.stringify({ sub: '00000000-0000-4000-8000-000000000001', role: 'USER' }),
)}.signature`

const originalAdapter = apiClient.defaults.adapter
afterEach(() => {
  apiClient.defaults.adapter = originalAdapter
})

/** Backend giả luôn trả 200, để biết request nào thực sự được gửi lên. */
function setup(page: 'register' | 'login') {
  const requests: InternalAxiosRequestConfig[] = []
  apiClient.defaults.adapter = async (config) => {
    requests.push(config)
    const data =
      config.url === '/auth/login'
        ? { accessToken, refreshToken: 'refresh-token' }
        : { email: 'hoang@example.com' }

    return {
      data: { statusCode: 200, success: true, data, message: 'OK', timestamp: '' },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }
  }

  render(
    <ToastProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={[`/${page}`]}>
          <Routes>
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register/verify" element={<p>Bước xác nhận email</p>} />
            <Route path="/dashboard" element={<p>Trang tổng quan</p>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </ToastProvider>,
  )

  return requests
}

function fillRegisterForm(password: string) {
  fireEvent.change(screen.getByLabelText(/^Họ và tên/), { target: { value: 'Lê Hữu Việt Hoàng' } })
  fireEvent.change(screen.getByLabelText(/^Email/), { target: { value: 'hoang@example.com' } })
  fireEvent.change(screen.getByLabelText(/^Mật khẩu/), { target: { value: password } })
  fireEvent.change(screen.getByLabelText(/^Nhập lại mật khẩu/), { target: { value: password } })
  fireEvent.click(screen.getByRole('button', { name: 'Gửi mã xác nhận' }))
}

/** Nhãn checklist của luật còn thiếu, để kiểm đúng luật nào bị tô là chưa đạt. */
const RULE_TEXT = {
  length: /^Từ 8 đến 72 ký tự/,
  uppercase: /^Có ít nhất 1 chữ in hoa/,
  number: /^Có ít nhất 1 chữ số/,
  special: /^Có ít nhất 1 ký tự đặc biệt/,
} as const

test.each([
  ['password', ['uppercase', 'number', 'special']],
  ['Password1', ['special']],
  ['Password!', ['number']],
  ['password1!', ['uppercase']],
  // Khoảng trắng không được tính là ký tự đặc biệt.
  ['Pass 1word', ['special']],
] as [string, (keyof typeof RULE_TEXT)[]][])(
  'đăng ký với "%s" bị chặn, chỉ rõ luật còn thiếu',
  async (password, unmet) => {
    const requests = setup('register')

    fillRegisterForm(password)

    expect(await screen.findByText('Mật khẩu chưa đạt các yêu cầu bên dưới')).toBeInTheDocument()
    for (const rule of unmet) {
      expect(screen.getByText(RULE_TEXT[rule])).toHaveTextContent('(chưa đạt)')
    }
    // Luật đã đạt thì không bị báo thiếu.
    const met = Object.keys(RULE_TEXT).filter(
      (rule) => !unmet.includes(rule as keyof typeof RULE_TEXT),
    ) as (keyof typeof RULE_TEXT)[]
    for (const rule of met) {
      expect(screen.getByText(RULE_TEXT[rule])).toHaveTextContent('(đã đạt)')
    }

    expect(requests.filter((request) => request.url === '/auth/register')).toHaveLength(0)
  },
)

test.each([
  'Str0ngPass!',
  // Chữ in hoa tiếng Việt (Đ) cũng được tính là chữ in hoa.
  'đăngký1@Đ',
])('đăng ký với "%s" được gửi lên backend', async (password) => {
  const requests = setup('register')

  fillRegisterForm(password)

  expect(await screen.findByText('Bước xác nhận email')).toBeInTheDocument()
  const registered = requests.filter((request) => request.url === '/auth/register')
  expect(JSON.parse(registered[0].data as string)).toEqual({
    fullName: 'Lê Hữu Việt Hoàng',
    email: 'hoang@example.com',
    password,
  })
})

test('đăng nhập không áp luật mật khẩu mới: mật khẩu cũ yếu vẫn gửi lên được', async () => {
  const requests = setup('login')

  fireEvent.change(screen.getByLabelText(/^Email/), { target: { value: 'hoang@example.com' } })
  // Mật khẩu yếu đủ đường: không hoa, không số, không ký tự đặc biệt, dưới 8 ký tự.
  fireEvent.change(screen.getByLabelText(/^Mật khẩu/), { target: { value: 'cu' } })
  fireEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }))

  expect(await screen.findByText('Trang tổng quan')).toBeInTheDocument()
  const loggedIn = requests.filter((request) => request.url === '/auth/login')
  expect(JSON.parse(loggedIn[0].data as string)).toEqual({
    email: 'hoang@example.com',
    password: 'cu',
  })
})

test('trang đăng nhập có link sang luồng quên mật khẩu', () => {
  setup('login')

  expect(screen.getByRole('link', { name: 'Quên mật khẩu?' })).toHaveAttribute(
    'href',
    '/forgot-password',
  )
})

test('form đăng nhập không hiện checklist luật mật khẩu', () => {
  setup('login')

  expect(screen.queryByText('Mật khẩu cần:')).not.toBeInTheDocument()
})

test('ô mật khẩu đăng nhập có nút hiện mật khẩu', () => {
  setup('login')

  const input = screen.getByLabelText(/^Mật khẩu/)
  expect(input).toHaveAttribute('type', 'password')

  fireEvent.click(screen.getByRole('button', { name: 'Hiện mật khẩu' }))
  expect(input).toHaveAttribute('type', 'text')
})
