import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, test } from 'vitest'

import { InterviewListPage } from './InterviewListPage'

import { ToastProvider } from '@/contexts/ToastProvider'
import { apiClient } from '@/services/apiClient'
import { fakeDeleteBackend } from '@/test/deleteBackend'
import { session, sessionPage } from '@/test/sessionFixtures'

const originalAdapter = apiClient.defaults.adapter
afterEach(() => {
  apiClient.defaults.adapter = originalAdapter
})

function renderPage() {
  render(
    <ToastProvider>
      <MemoryRouter>
        <InterviewListPage />
      </MemoryRouter>
    </ToastProvider>,
  )
}

test('xoá phòng từ thẻ: gửi DELETE theo sessionPublicId rồi tải lại', async () => {
  let items = [{ ...session, title: 'Phòng A' }]
  const requests = fakeDeleteBackend(
    () => sessionPage(items),
    () => {
      items = []
      return 200
    },
  )
  renderPage()

  fireEvent.click(await screen.findByRole('button', { name: 'Xoá Phòng A' }))
  const dialog = screen.getByRole('alertdialog', { name: 'Xoá buổi phỏng vấn?' })
  fireEvent.click(within(dialog).getByRole('button', { name: 'Xoá buổi' }))

  expect(await screen.findByText('Chưa có buổi phỏng vấn nào')).toBeInTheDocument()
  expect(requests.map((r) => [r.method, r.url])).toEqual([
    ['get', '/interview-session'],
    ['delete', `/interviews/${session.sessionPublicId}`],
    ['get', '/interview-session'],
  ])
})

test('phiên đang diễn ra không có nút xoá', async () => {
  fakeDeleteBackend(() =>
    sessionPage([{ ...session, title: 'Phòng đang chạy', status: 'IN_PROGRESS' }]),
  )
  renderPage()

  await screen.findByRole('heading', { name: 'Phòng đang chạy' })
  expect(screen.queryByRole('button', { name: /^Xoá / })).not.toBeInTheDocument()
})

test('xoá phòng cuối cùng của trang sau thì lùi một trang', async () => {
  let deleted = false
  const requests = fakeDeleteBackend(
    ({ params }) =>
      params.pageNumber === 2
        ? sessionPage([{ ...session, title: 'Phòng cuối' }], 2, 2)
        : sessionPage([{ ...session, title: 'Phòng đầu' }], 1, deleted ? 1 : 2),
    () => {
      deleted = true
      return 200
    },
  )
  renderPage()
  fireEvent.click(await screen.findByRole('button', { name: 'Trang sau' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Xoá Phòng cuối' }))
  fireEvent.click(screen.getByRole('button', { name: 'Xoá buổi' }))

  expect(await screen.findByRole('heading', { name: 'Phòng đầu' })).toBeInTheDocument()
  await waitFor(() => expect(requests.at(-1)?.params).toMatchObject({ pageNumber: 1 }))
})
