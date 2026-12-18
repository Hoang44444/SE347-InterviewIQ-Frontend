import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, test } from 'vitest'

import { HistoryPage } from './HistoryPage'

import { ToastProvider } from '@/contexts/ToastProvider'
import { apiClient } from '@/services/apiClient'
import { fakeDeleteBackend } from '@/test/deleteBackend'
import type { InterviewHistoryItem } from '@/types/history'
import type { InterviewSessionStatus } from '@/types/interview'

const originalAdapter = apiClient.defaults.adapter
afterEach(() => {
  apiClient.defaults.adapter = originalAdapter
})

function itemOf(status: InterviewSessionStatus, title: string = status): InterviewHistoryItem {
  return {
    id: `id-${title}`,
    title,
    status,
    totalQuestions: 5,
    durationSeconds: null,
    overallScore: null,
    startedAt: null,
    completedAt: null,
    createdAt: '2026-10-20T07:58:11.000Z',
    isFlagged: false,
    cheatEventCount: 0,
  }
}

function pageOf(items: InterviewHistoryItem[], currentPage = 1, totalPages = 1) {
  return {
    items,
    totalPages,
    currentPage,
    pageNumber: currentPage,
    pageSize: 20,
    hasPrevious: currentPage > 1,
    hasNext: currentPage < totalPages,
  }
}

function renderPage() {
  render(
    <ToastProvider>
      <MemoryRouter>
        <HistoryPage />
      </MemoryRouter>
    </ToastProvider>,
  )
}

/** Mở hộp xác nhận của một dòng rồi trả về chính hộp đó. */
async function askDelete(title: string) {
  fireEvent.click(await screen.findByRole('button', { name: `Xoá ${title}` }))
  return screen.getByRole('alertdialog', { name: 'Xoá buổi phỏng vấn?' })
}

function confirm(dialog: HTMLElement) {
  fireEvent.click(within(dialog).getByRole('button', { name: 'Xoá buổi' }))
}

test('chỉ buổi ở trạng thái backend cho xoá mới có nút xoá', async () => {
  const statuses: InterviewSessionStatus[] = [
    'CREATED',
    'IN_PROGRESS',
    'SUBMITTED',
    'SCORING',
    'COMPLETED',
    'FAILED',
    'CANCELLED',
  ]
  fakeDeleteBackend(() => pageOf(statuses.map((status) => itemOf(status))))
  renderPage()
  await screen.findByRole('heading', { name: 'CREATED' })

  expect(
    screen.getAllByRole('button', { name: /^Xoá [A-Z]/ }).map((b) => b.getAttribute('aria-label')),
  ).toEqual(['Xoá CREATED', 'Xoá COMPLETED', 'Xoá FAILED', 'Xoá CANCELLED'])
})

test('bấm Huỷ thì không gửi request xoá', async () => {
  const requests = fakeDeleteBackend(() => pageOf([itemOf('COMPLETED', 'Buổi A')]))
  renderPage()

  const dialog = await askDelete('Buổi A')
  fireEvent.click(within(dialog).getByRole('button', { name: 'Huỷ' }))

  // hộp lặn xuống rồi mới đóng
  await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
  expect(requests.map((r) => r.method)).toEqual(['get'])
})

test('xác nhận xoá thì gửi một DELETE rồi tải lại danh sách', async () => {
  let items = [itemOf('COMPLETED', 'Buổi A'), itemOf('FAILED', 'Buổi B')]
  const requests = fakeDeleteBackend(
    () => pageOf(items),
    () => {
      items = items.slice(1)
      return 200
    },
  )
  renderPage()

  const dialog = await askDelete('Buổi A')
  // Bấm đúp: giữ tham chiếu vì tên nút đổi khi spinner hiện.
  const button = within(dialog).getByRole('button', { name: 'Xoá buổi' })
  fireEvent.click(button)
  fireEvent.click(button)

  expect(await screen.findByText('Đã xoá buổi phỏng vấn')).toBeInTheDocument()
  await waitFor(() => expect(screen.queryByRole('heading', { name: 'Buổi A' })).toBeNull())
  expect(await screen.findByRole('heading', { name: 'Buổi B' })).toBeInTheDocument()
  expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  expect(requests.map((r) => r.method)).toEqual(['get', 'delete', 'get'])
  expect(requests[1].url).toBe(`/interviews/${encodeURIComponent('id-Buổi A')}`)
})

test('xoá buổi cuối cùng của trang sau thì lùi một trang', async () => {
  let deleted = false
  const requests = fakeDeleteBackend(
    ({ params }) =>
      params.pageNumber === 2
        ? pageOf([itemOf('COMPLETED', 'Buổi cuối')], 2, 2)
        : pageOf([itemOf('COMPLETED', 'Buổi đầu')], 1, deleted ? 1 : 2),
    () => {
      deleted = true
      return 200
    },
  )
  renderPage()
  fireEvent.click(await screen.findByRole('button', { name: 'Trang sau' }))

  confirm(await askDelete('Buổi cuối'))

  expect(await screen.findByRole('heading', { name: 'Buổi đầu' })).toBeInTheDocument()
  expect(requests.at(-1)?.params).toMatchObject({ pageNumber: 1 })
})

test.each([
  [404, 'Buổi này không còn tồn tại.'],
  [409, 'Buổi này đang diễn ra hoặc đang được chấm nên chưa xoá được.'],
])('lỗi %i: đóng hộp, báo lý do và tải lại danh sách', async (status, message) => {
  const requests = fakeDeleteBackend(
    () => pageOf([itemOf('COMPLETED', 'Buổi A')]),
    () => status,
  )
  renderPage()

  confirm(await askDelete('Buổi A'))

  expect(await screen.findByText(message)).toBeInTheDocument()
  await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
  await waitFor(() => expect(requests.map((r) => r.method)).toEqual(['get', 'delete', 'get']))
})

test('máy chủ lỗi: giữ hộp xác nhận để thử lại, không tải lại danh sách', async () => {
  const requests = fakeDeleteBackend(
    () => pageOf([itemOf('COMPLETED', 'Buổi A')]),
    () => 500,
  )
  renderPage()

  const dialog = await askDelete('Buổi A')
  confirm(dialog)

  expect(await within(dialog).findByRole('alert')).toHaveTextContent('Máy chủ đang gặp sự cố')
  expect(within(dialog).getByRole('button', { name: 'Xoá buổi' })).toBeEnabled()
  expect(requests.map((r) => r.method)).toEqual(['get', 'delete'])
})
