import { render, screen } from '@testing-library/react'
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

test('shows the admin links to an ADMIN', () => {
  auth.value = { ...auth.value, user: user('ADMIN'), isAuthenticated: true }
  renderLayout()

  expect(screen.getByRole('link', { name: 'Quản trị · Người dùng' })).toHaveAttribute(
    'href',
    '/admin/users',
  )
  expect(screen.getByRole('link', { name: 'Quản trị · Chi phí LLM' })).toHaveAttribute(
    'href',
    '/admin/llm-usage',
  )
  expect(screen.getByRole('link', { name: 'Quản trị · Ngân hàng chung' })).toHaveAttribute(
    'href',
    '/admin/question-bank',
  )
  expect(screen.getByRole('link', { name: 'Lịch sử' })).toBeInTheDocument()
})

test('hides the admin links from a regular USER but keeps the normal nav', () => {
  auth.value = { ...auth.value, user: user('USER'), isAuthenticated: true }
  renderLayout()

  expect(screen.queryByRole('link', { name: /Quản trị/ })).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Lịch sử' })).toBeInTheDocument()
})
