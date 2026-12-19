import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { beforeEach, expect, test, vi } from 'vitest'

import { AdminRoute } from './AdminRoute'

import type { User } from '@/types/auth'

const auth = vi.hoisted(() => ({
  value: { user: null as User | null, isLoading: false, isAuthenticated: false },
}))
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => auth.value }))

function renderAt(path = '/admin/users') {
  const router = createMemoryRouter(
    [
      {
        element: <AdminRoute />,
        children: [{ path: '/admin/users', element: <p>Bảng người dùng</p> }],
      },
      { path: '/login', element: <p>Trang đăng nhập</p> },
    ],
    { initialEntries: [path] },
  )
  render(<RouterProvider router={router} />)
}

const user = (role: User['role']): User => ({
  id: '00000000-0000-4000-8000-000000000001',
  role,
  email: 'a@example.com',
})

beforeEach(() => {
  auth.value = { user: null, isLoading: false, isAuthenticated: false }
})

test('renders the admin page for an ADMIN', () => {
  auth.value = { user: user('ADMIN'), isLoading: false, isAuthenticated: true }

  renderAt()

  expect(screen.getByText('Bảng người dùng')).toBeInTheDocument()
})

test('shows the 404 page to a regular USER, without revealing the admin page', () => {
  auth.value = { user: user('USER'), isLoading: false, isAuthenticated: true }

  renderAt()

  expect(screen.queryByText('Bảng người dùng')).not.toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Không tìm thấy trang này' })).toBeInTheDocument()
})

test('sends an anonymous visitor to the login page', () => {
  renderAt()

  expect(screen.getByText('Trang đăng nhập')).toBeInTheDocument()
  expect(screen.queryByText('Bảng người dùng')).not.toBeInTheDocument()
})

test('shows neither the page nor the 404 while the session is still loading', () => {
  auth.value = { user: null, isLoading: true, isAuthenticated: false }

  renderAt()

  expect(screen.queryByText('Bảng người dùng')).not.toBeInTheDocument()
  expect(screen.queryByText('Không tìm thấy trang này')).not.toBeInTheDocument()
  expect(screen.queryByText('Trang đăng nhập')).not.toBeInTheDocument()
})
