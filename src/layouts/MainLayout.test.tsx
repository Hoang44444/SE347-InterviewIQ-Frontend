import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, expect, test, vi } from 'vitest'

import { MainLayout } from './MainLayout'

import type { User } from '@/types/auth'

const auth = vi.hoisted(() => ({
  value: {} as { user: User | null; isAuthenticated: boolean; logout: () => Promise<void> },
}))
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => auth.value }))
vi.mock('@/hooks/useToast', () => ({ useToast: () => ({ success: vi.fn(), error: vi.fn() }) }))

const user = (role: User['role']): User => ({ id: 'u1', role, email: 'a@example.com' })

function renderLayout() {
  render(
    <MemoryRouter>
      <MainLayout />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  auth.value = { user: null, isAuthenticated: false, logout: async () => {} }
})

test('an ADMIN sees only the admin area and profile in the menu', () => {
  auth.value = { ...auth.value, user: user('ADMIN'), isAuthenticated: true }
  renderLayout()

  const header = within(screen.getByRole('banner'))
  expect(header.getByRole('link', { name: 'Người dùng' })).toHaveAttribute('href', '/admin/users')
  expect(header.getByRole('link', { name: 'Chi phí LLM' })).toHaveAttribute(
    'href',
    '/admin/llm-usage',
  )
  expect(header.getByRole('link', { name: 'Ngân hàng chung' })).toHaveAttribute(
    'href',
    '/admin/question-bank',
  )
  expect(header.getByRole('link', { name: 'Hồ sơ' })).toHaveAttribute('href', '/profile')
  expect(header.queryByRole('link', { name: 'Tổng quan' })).not.toBeInTheDocument()
  expect(header.queryByRole('link', { name: 'CV của tôi' })).not.toBeInTheDocument()
})

test('an ADMIN gets an admin footer instead of the practice links', () => {
  auth.value = { ...auth.value, user: user('ADMIN'), isAuthenticated: true }
  render(
    <MemoryRouter initialEntries={['/admin/users']}>
      <MainLayout />
    </MemoryRouter>,
  )

  const footer = within(screen.getByRole('contentinfo'))
  expect(footer.getByRole('heading', { name: 'Quản trị' })).toBeInTheDocument()
  expect(footer.queryByRole('link', { name: 'Phòng phỏng vấn' })).not.toBeInTheDocument()
})

test('hides the admin links from a regular USER but keeps the normal nav', () => {
  auth.value = { ...auth.value, user: user('USER'), isAuthenticated: true }
  renderLayout()

  const header = within(screen.getByRole('banner'))
  expect(header.queryByRole('link', { name: 'Người dùng' })).not.toBeInTheDocument()
  expect(header.getByRole('link', { name: 'Lịch sử' })).toBeInTheDocument()
})
