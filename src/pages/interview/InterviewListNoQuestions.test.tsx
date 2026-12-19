import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { InternalAxiosRequestConfig } from 'axios'
import { Route, Routes, useLocation } from 'react-router-dom'
import { afterEach, expect, test, vi } from 'vitest'

import { InterviewListPage } from './InterviewListPage'
import { InterviewRoomPage } from './InterviewRoomPage'

import { ToastProvider } from '@/contexts/ToastProvider'
import { apiClient } from '@/services/apiClient'
import { roomLoadData, session, sessionPage, startedSession } from '@/test/sessionFixtures'
import { TestRouter } from '@/test/TestRouter'

vi.mock('socket.io-client', () => ({
  io: () => ({ connected: false, active: false, connect: vi.fn(), disconnect: vi.fn() }),
}))

const originalAdapter = apiClient.defaults.adapter
afterEach(() => {
  apiClient.defaults.adapter = originalAdapter
})

function CurrentPath() {
  return <output data-testid="path">{useLocation().pathname}</output>
}

/** Lần sinh câu hỏi trước đã lỗi: máy chủ trả bộ câu hỏi rỗng cho phiên này. */
function setup(items = [session], url = '/interviews') {
  const posts: InternalAxiosRequestConfig[] = []
  apiClient.defaults.adapter = async (config) => {
    const requestUrl = config.url ?? ''
    let data: unknown
    if (config.method === 'post') {
      posts.push(config)
      data = null
    } else if (requestUrl.endsWith('/questions')) {
      data = { sessionPublicId: session.sessionPublicId, questions: [] }
    } else {
      data = roomLoadData(config) ?? sessionPage(items)
    }
    return { data: { success: true, data }, status: 200, statusText: 'OK', headers: {}, config }
  }
  render(
    <ToastProvider>
      <TestRouter initialEntries={[url]}>
        <CurrentPath />
        <Routes>
          <Route path="/interviews" element={<InterviewListPage />} />
          <Route path="/interviews/:id" element={<InterviewRoomPage />} />
        </Routes>
      </TestRouter>
    </ToastProvider>,
  )
  return { posts }
}

test('Bắt đầu ở danh sách không bắt đầu phiên chưa có câu hỏi mà đưa vào phòng để sinh câu hỏi', async () => {
  const { posts } = setup()

  const [start] = await screen.findAllByRole('button', { name: 'Bắt đầu' })
  await waitFor(() => expect(start).toBeEnabled())
  fireEvent.click(start)

  await waitFor(() =>
    expect(screen.getByTestId('path')).toHaveTextContent(`/interviews/${session.sessionPublicId}`),
  )
  expect(await screen.findByText('Chưa có câu hỏi')).toBeInTheDocument()
  // Vẫn là phòng của phiên CREATED, nơi sinh được câu hỏi; chưa có câu nào nên chưa bấm Bắt đầu được.
  expect(await screen.findByRole('button', { name: 'Bắt đầu' })).toBeDisabled()
  expect(posts).toHaveLength(0)
})

test('phòng đã bắt đầu mà không có câu hỏi giải thích lý do và mời tạo buổi mới', async () => {
  setup([{ ...session, ...startedSession }], `/interviews/${session.sessionPublicId}`)

  expect(
    await screen.findByRole('heading', { name: 'Buổi này chưa có câu hỏi nào' }),
  ).toBeInTheDocument()
  expect(screen.getByText(/không làm tiếp được/)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Tạo buổi mới' })).toHaveAttribute(
    'href',
    '/interviews/new',
  )
  expect(screen.getByRole('link', { name: 'Về danh sách' })).toHaveAttribute('href', '/interviews')
})
