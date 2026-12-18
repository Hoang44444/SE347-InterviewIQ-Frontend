import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { InternalAxiosRequestConfig } from 'axios'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, expect, test, vi } from 'vitest'

import { ForgotPasswordPage } from './ForgotPasswordPage'

import { STORAGE_KEYS } from '@/constants'
import { AuthProvider } from '@/contexts/AuthProvider'
import { ToastProvider } from '@/contexts/ToastProvider'
import { apiClient } from '@/services/apiClient'
import { storage } from '@/utils/storage'

// Rút thời gian chờ dấu tick cho test chạy nhanh; vẫn đủ để thấy trạng thái đã xác nhận.
vi.mock('@/constants/auth', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/constants/auth')>()),
  OTP_VERIFIED_PAUSE_MS: 100,
}))

const email = 'hoang@example.com'
const resetToken = 'a'.repeat(64)
const strongPassword = 'Str0ngPass!'

/** Lỗi đúng hình dạng AxiosError để response interceptor dựng được ApiError. */
function httpError(config: InternalAxiosRequestConfig, status: number, message: string) {
  return {
    isAxiosError: true,
    message,
    config,
    response: {
      status,
      statusText: '',
      headers: {},
      config,
      data: { statusCode: status, success: false, code: 'ERROR', message, path: '', timestamp: '' },
    },
  }
}

/** Lỗi 400 kèm errors[] theo field, giống ValidationPipe của backend. */
function validationError(
  config: InternalAxiosRequestConfig,
  errors: { field: string; messages: string[] }[],
) {
  const base = httpError(config, 400, 'Request validation failed')
  return {
    ...base,
    response: {
      ...base.response,
      data: { ...base.response.data, code: 'BAD_REQUEST', errors },
    },
  }
}

const originalAdapter = apiClient.defaults.adapter
afterEach(() => {
  apiClient.defaults.adapter = originalAdapter
})

interface Backend {
  forgot?: (config: InternalAxiosRequestConfig) => null
  verify?: (config: InternalAxiosRequestConfig) => { resetToken: string }
  reset?: (config: InternalAxiosRequestConfig) => null
}

function setup(backend: Backend = {}) {
  const requests: InternalAxiosRequestConfig[] = []
  apiClient.defaults.adapter = async (config) => {
    requests.push(config)
    const data =
      config.url === '/auth/password/forgot'
        ? (backend.forgot ?? (() => null))(config)
        : config.url === '/auth/password/verify'
          ? (backend.verify ?? (() => ({ resetToken })))(config)
          : config.url === '/auth/password/reset'
            ? (backend.reset ?? (() => null))(config)
            : null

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
        <MemoryRouter initialEntries={['/forgot-password']}>
          <Routes>
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/login" element={<p>Trang đăng nhập</p>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </ToastProvider>,
  )

  return requests
}

function requestsTo(requests: InternalAxiosRequestConfig[], url: string) {
  return requests.filter((request) => request.url === url && request.method === 'post')
}

const body = (config: InternalAxiosRequestConfig) =>
  JSON.parse(config.data as string) as Record<string, string>

/** Bước 1: nhập email rồi gửi. */
function submitEmail(value = email) {
  fireEvent.change(screen.getByLabelText(/^Email/), { target: { value } })
  fireEvent.click(screen.getByRole('button', { name: 'Gửi mã xác nhận' }))
}

/** Bước 2: dán cả 6 số vào ô OTP, trang tự xác nhận. */
function submitOtp(code: string) {
  fireEvent.change(screen.getByLabelText(/^Mã xác nhận/), { target: { value: code } })
}

/** Bước 3: điền mật khẩu mới và ô nhập lại. */
function submitNewPassword(password: string, confirm = password) {
  fireEvent.change(screen.getByLabelText(/^Mật khẩu mới/), { target: { value: password } })
  fireEvent.change(screen.getByLabelText(/^Nhập lại mật khẩu mới/), { target: { value: confirm } })
  fireEvent.click(screen.getByRole('button', { name: 'Đặt lại mật khẩu' }))
}

test('đi trọn ba bước rồi về trang đăng nhập', async () => {
  // Phiên cũ trên máy này: backend thu hồi hết refresh token nên phải bị xoá.
  storage.set(STORAGE_KEYS.accessToken, 'access-token')
  storage.set(STORAGE_KEYS.refreshToken, 'refresh-token')
  const requests = setup()

  submitEmail()
  expect(await screen.findByRole('heading', { name: 'Nhập mã xác nhận' })).toBeInTheDocument()
  expect(body(requestsTo(requests, '/auth/password/forgot')[0])).toEqual({ email })

  submitOtp('012345')
  expect(await screen.findByRole('heading', { name: 'Đặt mật khẩu mới' })).toBeInTheDocument()
  // OTP là string nên số 0 ở đầu không bị mất.
  expect(body(requestsTo(requests, '/auth/password/verify')[0])).toEqual({ email, otp: '012345' })

  submitNewPassword(strongPassword)
  expect(await screen.findByText('Trang đăng nhập')).toBeInTheDocument()
  expect(body(requestsTo(requests, '/auth/password/reset')[0])).toEqual({
    email,
    resetToken,
    newPassword: strongPassword,
  })
  expect(storage.get<string>(STORAGE_KEYS.accessToken)).toBeNull()
  expect(storage.get<string>(STORAGE_KEYS.refreshToken)).toBeNull()
})

test('mã đúng thì gom thành dấu tick, khoá nút quay lại, rồi mới sang bước đặt mật khẩu', async () => {
  setup()

  submitEmail()
  await screen.findByRole('heading', { name: 'Nhập mã xác nhận' })
  submitOtp('123456')

  expect(await screen.findByText('Mã đã được xác nhận')).toBeInTheDocument()
  // Vẫn ở bước 2 trong lúc dấu tick chạy, và không cho quay lại giữa chừng.
  expect(screen.getByRole('heading', { name: 'Nhập mã xác nhận' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Quay lại sửa' })).toBeDisabled()

  expect(await screen.findByRole('heading', { name: 'Đặt mật khẩu mới' })).toBeInTheDocument()
})

test('reset token chỉ ở trong memory, không ghi xuống localStorage', async () => {
  setup()

  submitEmail()
  await screen.findByRole('heading', { name: 'Nhập mã xác nhận' })
  submitOtp('123456')
  await screen.findByRole('heading', { name: 'Đặt mật khẩu mới' })

  const stored = JSON.stringify(Object.values(STORAGE_KEYS).map((key) => storage.get(key)))
  expect(stored).not.toContain(resetToken)
})

test('email chưa đăng ký vẫn sang bước nhập mã, không nói là email không tồn tại', async () => {
  // Backend luôn trả 200 để không ai dò được email nào đã đăng ký.
  setup()

  submitEmail('khong-ton-tai@example.com')

  expect(await screen.findByRole('heading', { name: 'Nhập mã xác nhận' })).toBeInTheDocument()
  expect(screen.queryByText(/chưa đăng ký|không tồn tại/i)).not.toBeInTheDocument()
})

test('429 ở bước gửi mã vẫn sang bước nhập mã và bắt chờ 60 giây', async () => {
  const requests = setup({
    forgot: (config) => {
      throw httpError(config, 429, 'Please wait before requesting a new OTP')
    },
  })

  submitEmail()

  expect(await screen.findByRole('heading', { name: 'Nhập mã xác nhận' })).toBeInTheDocument()
  expect(screen.getByRole('alert')).toHaveTextContent('Mã xác nhận vừa được gửi tới email này')
  // Đang đếm ngược thì chưa cho gửi lại.
  expect(screen.queryByRole('button', { name: 'gửi lại mã' })).not.toBeInTheDocument()
  expect(screen.getByText(/gửi lại sau/)).toBeInTheDocument()
  expect(requestsTo(requests, '/auth/password/verify')).toHaveLength(0)
})

test('mã sai thì báo lỗi và vẫn ở bước nhập mã', async () => {
  setup({
    verify: (config) => {
      throw httpError(config, 400, 'Invalid or expired OTP')
    },
  })

  submitEmail()
  await screen.findByRole('heading', { name: 'Nhập mã xác nhận' })
  submitOtp('000000')

  expect(await screen.findByRole('alert')).toHaveTextContent('Mã không đúng hoặc đã hết hạn')
  expect(screen.getByRole('heading', { name: 'Nhập mã xác nhận' })).toBeInTheDocument()
})

test('sai quá nhiều lần thì cho gửi lại mã ngay, không phải chờ', async () => {
  setup({
    verify: (config) => {
      throw httpError(config, 429, 'Too many attempts, please request a new OTP')
    },
  })

  submitEmail()
  await screen.findByRole('heading', { name: 'Nhập mã xác nhận' })
  submitOtp('000000')

  expect(await screen.findByRole('alert')).toHaveTextContent('Bạn đã nhập sai 5 lần')
  // Backend đã xoá mã nên đồng hồ chờ được gỡ.
  expect(await screen.findByRole('button', { name: 'gửi lại mã' })).toBeInTheDocument()
})

test('reset token hết hạn thì đưa về bước nhập email', async () => {
  setup({
    reset: (config) => {
      throw httpError(config, 400, 'Invalid or expired reset token, please request a new OTP')
    },
  })

  submitEmail()
  await screen.findByRole('heading', { name: 'Nhập mã xác nhận' })
  submitOtp('123456')
  await screen.findByRole('heading', { name: 'Đặt mật khẩu mới' })
  submitNewPassword(strongPassword)

  expect(await screen.findByRole('heading', { name: 'Quên mật khẩu' })).toBeInTheDocument()
  expect(screen.getByRole('alert')).toHaveTextContent('Mã đặt lại đã hết hạn hoặc đã dùng')
})

test('mật khẩu mới yếu bị chặn tại FE, không gọi backend', async () => {
  const requests = setup()

  submitEmail()
  await screen.findByRole('heading', { name: 'Nhập mã xác nhận' })
  submitOtp('123456')
  await screen.findByRole('heading', { name: 'Đặt mật khẩu mới' })
  submitNewPassword('password')

  expect(await screen.findByRole('alert')).toHaveTextContent('Mật khẩu chưa đạt các yêu cầu')
  expect(requestsTo(requests, '/auth/password/reset')).toHaveLength(0)
})

test('checklist tick dần theo từng luật trong lúc gõ', async () => {
  setup()

  submitEmail()
  await screen.findByRole('heading', { name: 'Nhập mã xác nhận' })
  submitOtp('123456')
  await screen.findByRole('heading', { name: 'Đặt mật khẩu mới' })

  const field = screen.getByLabelText(/^Mật khẩu mới/)

  // 'password': đủ dài nhưng thiếu hoa, số và ký tự đặc biệt — cả ba phải hiện cùng lúc.
  fireEvent.change(field, { target: { value: 'password' } })
  await waitFor(() => {
    expect(screen.getByText(/^Từ 8 đến 72 ký tự/)).toHaveTextContent('(đã đạt)')
  })
  expect(screen.getByText(/^Có ít nhất 1 chữ in hoa/)).toHaveTextContent('(chưa đạt)')
  expect(screen.getByText(/^Có ít nhất 1 chữ số/)).toHaveTextContent('(chưa đạt)')
  expect(screen.getByText(/^Có ít nhất 1 ký tự đặc biệt/)).toHaveTextContent('(chưa đạt)')

  fireEvent.change(field, { target: { value: strongPassword } })
  await waitFor(() => {
    expect(screen.getByText(/^Có ít nhất 1 ký tự đặc biệt/)).toHaveTextContent('(đã đạt)')
  })
  expect(screen.getByText(/^Có ít nhất 1 chữ in hoa/)).toHaveTextContent('(đã đạt)')
  expect(screen.getByText(/^Có ít nhất 1 chữ số/)).toHaveTextContent('(đã đạt)')
})

test('hiện đủ mọi luật backend chê khi 400 trả về nhiều message', async () => {
  // Giả cảnh luật FE và backend lệch nhau: FE cho qua, backend vẫn chê.
  setup({
    reset: (config) => {
      throw validationError(config, [
        {
          field: 'newPassword',
          messages: [
            'New password must contain at least one uppercase letter',
            'New password must contain at least one number',
          ],
        },
      ])
    },
  })

  submitEmail()
  await screen.findByRole('heading', { name: 'Nhập mã xác nhận' })
  submitOtp('123456')
  await screen.findByRole('heading', { name: 'Đặt mật khẩu mới' })
  submitNewPassword(strongPassword)

  const alert = await screen.findByRole('alert')
  expect(alert).toHaveTextContent('có ít nhất 1 chữ in hoa')
  expect(alert).toHaveTextContent('có ít nhất 1 chữ số')
})

test('mật khẩu nhập lại không khớp thì chặn tại FE', async () => {
  const requests = setup()

  submitEmail()
  await screen.findByRole('heading', { name: 'Nhập mã xác nhận' })
  submitOtp('123456')
  await screen.findByRole('heading', { name: 'Đặt mật khẩu mới' })
  submitNewPassword(strongPassword, 'Str0ngPass?')

  expect(await screen.findByRole('alert')).toHaveTextContent('Mật khẩu nhập lại không khớp')
  expect(requestsTo(requests, '/auth/password/reset')).toHaveLength(0)
})

test('bước đặt mật khẩu mới xem lại được mật khẩu vừa gõ', async () => {
  setup()

  submitEmail()
  await screen.findByRole('heading', { name: 'Nhập mã xác nhận' })
  submitOtp('123456')
  await screen.findByRole('heading', { name: 'Đặt mật khẩu mới' })

  const input = screen.getByLabelText(/^Mật khẩu mới/)
  fireEvent.change(input, { target: { value: strongPassword } })
  expect(input).toHaveAttribute('type', 'password')

  fireEvent.click(screen.getByRole('button', { name: 'Hiện mật khẩu mới' }))

  expect(input).toHaveAttribute('type', 'text')
  expect(input).toHaveValue(strongPassword)
})
