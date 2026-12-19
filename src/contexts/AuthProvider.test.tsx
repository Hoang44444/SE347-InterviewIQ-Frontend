import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { expect, test, vi } from 'vitest'

import { AuthProvider } from './AuthProvider'
import { ToastProvider } from './ToastProvider'

import { STORAGE_KEYS } from '@/constants'
import { useAuth } from '@/hooks/useAuth'
import { authService } from '@/services/authService'
import { userService } from '@/services/userService'
import type { User } from '@/types/auth'
import type { UserProfile } from '@/types/user'
import { storage } from '@/utils/storage'

vi.mock('@/services/authService', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services/authService')>()
  return { ...actual, authService: { ...actual.authService, login: vi.fn() } }
})

vi.mock('@/services/userService', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services/userService')>()
  return { ...actual, userService: { ...actual.userService, getMyProfile: vi.fn() } }
})

const USER_ID = '3f1c2b9e-8a4d-4f6b-9c1e-2d7a5b0e4f11'

/** JWT chỉ cần phần payload đọc được: FE không kiểm chữ ký. */
function fakeAccessToken(role: User['role'] = 'USER'): string {
  const payload = btoa(JSON.stringify({ sub: USER_ID, role }))
  return `header.${payload}.signature`
}

const PROFILE: UserProfile = {
  id: USER_ID,
  email: 'demo@interviewiq.dev',
  fullName: 'Minh Anh',
  avatarUrl: null,
  createdAt: '2026-10-20T07:58:11.000Z',
  updatedAt: '2026-10-20T07:58:11.000Z',
}

function wrapper({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <AuthProvider>{children}</AuthProvider>
    </ToastProvider>
  )
}

/** Dựng lời chào giống DashboardPage từ user trong context. */
function renderAuth() {
  return renderHook(
    () => {
      const auth = useAuth()
      return { auth, greeting: `Xin chào, ${auth.user?.fullName ?? 'bạn'}` }
    },
    { wrapper },
  )
}

test('has the real name as soon as login resolves, without a reload', async () => {
  vi.mocked(authService.login).mockResolvedValue({
    accessToken: fakeAccessToken(),
    refreshToken: 'refresh-token',
  })
  vi.mocked(userService.getMyProfile).mockResolvedValue(PROFILE)
  const { result } = renderAuth()
  expect(result.current.greeting).toBe('Xin chào, bạn')

  await act(() =>
    result.current.auth.login({ email: ' Demo@InterviewIQ.dev ', password: 'secret' }),
  )

  // Không waitFor: LoginPage điều hướng ngay khi login resolve, nên tên phải có sẵn lúc đó.
  expect(result.current.greeting).toBe('Xin chào, Minh Anh')
  expect(storage.get<User>(STORAGE_KEYS.user)).toMatchObject({
    id: USER_ID,
    email: PROFILE.email,
    fullName: 'Minh Anh',
  })
})

test('login resolves the signed-in user so the login page can pick the landing page', async () => {
  vi.mocked(authService.login).mockResolvedValue({
    accessToken: fakeAccessToken('ADMIN'),
    refreshToken: 'refresh-token',
  })
  vi.mocked(userService.getMyProfile).mockResolvedValue(PROFILE)
  const { result } = renderAuth()

  const signedIn = await act(() =>
    result.current.auth.login({ email: 'admin@interviewiq.dev', password: 'secret' }),
  )

  expect(signedIn).toMatchObject({ id: USER_ID, role: 'ADMIN' })
})

test('still logs in when the profile request fails', async () => {
  vi.mocked(authService.login).mockResolvedValue({
    accessToken: fakeAccessToken(),
    refreshToken: 'refresh-token',
  })
  vi.mocked(userService.getMyProfile).mockRejectedValue({ status: 0, message: 'Network Error' })
  const { result } = renderAuth()

  await act(() => result.current.auth.login({ email: 'demo@interviewiq.dev', password: 'secret' }))

  expect(result.current.auth.isAuthenticated).toBe(true)
  expect(result.current.auth.user?.email).toBe('demo@interviewiq.dev')
  expect(result.current.greeting).toBe('Xin chào, bạn')
})
