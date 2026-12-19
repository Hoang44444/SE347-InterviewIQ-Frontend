import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, expect, test, vi } from 'vitest'

import { AdminUsersPage } from './AdminUsersPage'

import { adminService } from '@/services/adminService'
import type { AdminUser, AdminUserPage } from '@/types/admin'

vi.mock('@/services/adminService', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/services/adminService')>()),
  adminService: { listUsers: vi.fn() },
}))

const listUsers = vi.mocked(adminService.listUsers)

const person = (n: number, role: AdminUser['role'] = 'USER'): AdminUser => ({
  id: `00000000-0000-4000-8000-00000000000${n}`,
  email: `user${n}@example.com`,
  fullName: `Người Dùng ${n}`,
  avatarUrl: null,
  role,
  createdAt: '2026-10-05T08:00:00.000Z',
  cvCount: n,
  interviewCount: n * 2,
})

function page(items: AdminUser[], extra: Partial<AdminUserPage> = {}): AdminUserPage {
  return {
    items,
    totalPages: 1,
    currentPage: 1,
    pageNumber: 1,
    pageSize: 20,
    hasPrevious: false,
    hasNext: false,
    ...extra,
  }
}

function renderPage() {
  render(
    <MemoryRouter>
      <AdminUsersPage />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  listUsers.mockReset()
})

test('lists users with role, CV count and interview count', async () => {
  listUsers.mockResolvedValue(page([person(1), person(2, 'ADMIN')]))
  renderPage()

  expect(await screen.findByText('user1@example.com')).toBeInTheDocument()
  expect(screen.getByText('Người Dùng 2')).toBeInTheDocument()
  const table = within(screen.getByRole('table'))
  expect(table.getByText('Quản trị viên')).toBeInTheDocument()
  expect(listUsers).toHaveBeenCalledWith(1, { search: '', role: '' })
})

test('filters by role and resets to page 1', async () => {
  listUsers.mockResolvedValue(page([person(1)]))
  renderPage()
  await screen.findByText('user1@example.com')

  fireEvent.change(screen.getByLabelText('Vai trò'), { target: { value: 'ADMIN' } })

  await waitFor(() => expect(listUsers).toHaveBeenLastCalledWith(1, { search: '', role: 'ADMIN' }))
})

test('debounces the search box', async () => {
  listUsers.mockResolvedValue(page([person(1)]))
  renderPage()
  await screen.findByText('user1@example.com')

  fireEvent.change(screen.getByLabelText('Tìm người dùng'), { target: { value: 'an' } })
  expect(listUsers).toHaveBeenCalledTimes(1)

  await waitFor(() => expect(listUsers).toHaveBeenCalledTimes(2))
  expect(listUsers).toHaveBeenLastCalledWith(1, { search: 'an', role: '' })
})

test('moves to the next page', async () => {
  listUsers.mockResolvedValue(page([person(1)], { totalPages: 2, hasNext: true }))
  renderPage()
  await screen.findByText('user1@example.com')

  fireEvent.click(screen.getByRole('button', { name: 'Trang sau' }))

  await waitFor(() => expect(listUsers).toHaveBeenLastCalledWith(2, { search: '', role: '' }))
})

test('shows the empty state', async () => {
  listUsers.mockResolvedValue(page([]))
  renderPage()

  expect(await screen.findByText('Chưa có người dùng nào')).toBeInTheDocument()
})

test('shows an error with a retry button', async () => {
  listUsers.mockRejectedValueOnce({ status: 500, message: 'x' })
  listUsers.mockResolvedValue(page([person(1)]))
  renderPage()

  expect(await screen.findByRole('alert')).toHaveTextContent('Máy chủ đang gặp sự cố')
  fireEvent.click(screen.getByRole('button', { name: 'Tải lại' }))

  expect(await screen.findByText('user1@example.com')).toBeInTheDocument()
})
