import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, expect, test, vi } from 'vitest'

import { InterviewRoom } from './InterviewRoomPage'

import { ToastProvider } from '@/contexts/ToastProvider'
import { answer, deferred } from '@/test/interviewFixtures'
import { mockMediaDevices } from '@/test/mediaDevices'
import { roomService } from '@/test/roomService'
import { TestRouter } from '@/test/TestRouter'
import type { Answer, InterviewRoomService } from '@/types/interview'

beforeEach(() => {
  mockMediaDevices()
})

function renderLobby(service: InterviewRoomService, id = 'session') {
  return render(
    <TestRouter>
      <ToastProvider>
        <InterviewRoom id={id} service={service} />
      </ToastProvider>
    </TestRouter>,
  )
}
/** Phòng chờ: bật camera và micro trước, nút bắt đầu chỉ mở khi thiết bị sẵn sàng. */
async function openRoom(service: InterviewRoomService, id = 'session') {
  const view = renderLobby(service, id)
  const start = await screen.findByRole('button', { name: 'Bắt đầu phỏng vấn' })
  expect(start).toBeDisabled()
  fireEvent.click(screen.getByRole('button', { name: 'Bật camera và micro' }))
  await waitFor(() => expect(start).toBeEnabled())
  fireEvent.click(start)
  return view
}
async function startVideo() {
  const enable = screen.queryByRole('button', { name: 'Bật camera và micro' })
  if (enable) fireEvent.click(enable)
  fireEvent.click(await screen.findByRole('button', { name: 'Bắt đầu ghi' }))
}
function submitAnswer() {
  fireEvent.click(screen.getByRole('button', { name: 'Nộp câu trả lời' }))
}
/** Nộp xong là phòng sang câu tiếp ngay, việc tải lên chạy nền. */
async function saveVideo() {
  await startVideo()
  submitAnswer()
}

test('requires video, then moves on at once while the answer uploads in the background', async () => {
  const service = roomService()
  const pending = deferred<Answer>()
  vi.mocked(service.submitAnswer).mockReturnValueOnce(pending.promise)
  await openRoom(service)
  expect(screen.getByRole('button', { name: 'Nộp bài phỏng vấn' })).toBeDisabled()
  expect(screen.getByRole('textbox')).toHaveAttribute('maxlength', '50000')
  submitAnswer()
  await screen.findByText('Cần có video')
  expect(service.getAnswerSignedParams).not.toHaveBeenCalled()

  await saveVideo()
  expect(await screen.findByRole('heading', { name: 'Second question' })).toBeInTheDocument()
  expect(screen.getByRole('textbox')).toBeEnabled()
  expect(screen.getByText('Đang tải 1 video')).toBeInTheDocument()
})

test('cannot submit the interview until every queued video is saved', async () => {
  const service = roomService()
  const pending = deferred<Answer>()
  vi.mocked(service.submitAnswer).mockReturnValueOnce(pending.promise)
  await openRoom(service)
  await saveVideo()
  await screen.findByRole('heading', { name: 'Second question' })
  await saveVideo()
  expect(await screen.findByText('Đang tải 2 video')).toBeInTheDocument()
  expect(screen.getByRole('textbox')).toBeDisabled()
  expect(screen.getByRole('button', { name: 'Nộp bài phỏng vấn' })).toBeDisabled()
  expect(service.submitAnswer).toHaveBeenCalledTimes(1)

  await act(async () => {
    pending.resolve(answer)
  })
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Nộp bài phỏng vấn' })).toBeEnabled(),
  )
  expect(screen.queryByText(/Đang tải \d video/)).not.toBeInTheDocument()
  expect(service.submitAnswer).toHaveBeenNthCalledWith(1, 'session', 'one', {
    cloudinaryPublicId: 'interview-answers/user/session/question/upload',
    transcript: '',
  })
  expect(service.submitAnswer).toHaveBeenCalledTimes(2)
})

test('a failed upload can be retried from another question without uploading again', async () => {
  const service = roomService()
  vi.mocked(service.submitAnswer).mockRejectedValueOnce({
    status: 500,
    message: 'Save unavailable',
  })
  await openRoom(service)
  fireEvent.change(screen.getByRole('textbox'), { target: { value: ' answer\n' } })
  await saveVideo()

  expect(
    await screen.findByText(/Save unavailable/, { selector: 'p[role="alert"]' }),
  ).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Second question' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Nộp bài phỏng vấn' })).toBeDisabled()

  fireEvent.click(screen.getByRole('button', { name: 'Thử lại câu 1' }))
  await waitFor(() =>
    expect(screen.queryByText(/Save unavailable/, { selector: 'p[role="alert"]' })).toBeNull(),
  )
  expect(service.uploadAnswerVideo).toHaveBeenCalledTimes(1)
  expect(service.submitAnswer).toHaveBeenLastCalledWith('session', 'one', {
    cloudinaryPublicId: 'interview-answers/user/session/question/upload',
    transcript: ' answer\n',
  })
})

test('retrying from the list sends the latest take, not the one that failed', async () => {
  const service = roomService()
  const failure = { status: 500, message: 'Save unavailable' }
  vi.mocked(service.submitAnswer).mockRejectedValueOnce(failure).mockRejectedValueOnce(failure)
  await openRoom(service)
  await saveVideo()
  await screen.findByRole('heading', { name: 'Second question' })
  await saveVideo()
  await screen.findByText('2 video chưa lưu được')

  // Câu 1: ghi lại nhưng chưa bấm nộp, rồi sang câu 2 và thử lại câu 1 từ danh sách.
  fireEvent.click(screen.getByRole('button', { name: 'Mở câu 1' }))
  fireEvent.click(screen.getByRole('button', { name: 'Ghi lại' }))
  fireEvent.click(screen.getByRole('button', { name: 'Bắt đầu ghi lại' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Dừng ghi' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Mở câu 2' }))
  fireEvent.click(screen.getByRole('button', { name: 'Thử lại câu 1' }))

  await waitFor(() => expect(service.uploadAnswerVideo).toHaveBeenCalledTimes(3))
  const blobs = vi.mocked(service.uploadAnswerVideo).mock.calls.map((call) => call[1].blob)
  expect(blobs[2]).not.toBe(blobs[0])
})

test('a failed question can be reopened, edited and sent again, then returns to the next one', async () => {
  const service = roomService()
  vi.mocked(service.submitAnswer).mockRejectedValueOnce({
    status: 500,
    message: 'Save unavailable',
  })
  await openRoom(service)
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'first' } })
  await saveVideo()
  await screen.findByText(/Save unavailable/, { selector: 'p[role="alert"]' })

  fireEvent.click(screen.getByRole('button', { name: 'Mở câu 1' }))
  expect(screen.getByRole('heading', { name: 'First question' })).toBeInTheDocument()
  expect(screen.getByRole('textbox')).toHaveValue('first')
  expect(screen.getByLabelText('Xem lại bản ghi câu 1')).toBeInTheDocument()
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'edited' } })
  fireEvent.click(screen.getByRole('button', { name: 'Thử lưu lại' }))

  expect(await screen.findByRole('heading', { name: 'Second question' })).toBeInTheDocument()
  await waitFor(() => expect(service.submitAnswer).toHaveBeenCalledTimes(2))
  expect(service.submitAnswer).toHaveBeenLastCalledWith('session', 'one', {
    cloudinaryPublicId: 'interview-answers/user/session/question/upload',
    transcript: 'edited',
  })
})

test('enables confirmation only after all saves; 202 shows scoring and separate answer/video durations', async () => {
  const service = roomService()
  vi.mocked(service.getScoringJobStatus).mockResolvedValue({
    jobId: 'job',
    sessionId: 'session',
    status: 'COMPLETED',
    createdAt: '2026-10-12',
    completedAt: '2026-10-12',
  })
  const { tracks } = mockMediaDevices()
  await openRoom(service)
  await saveVideo()
  await screen.findByRole('heading', { name: 'Second question' })
  await saveVideo()
  const finish = screen.getByRole('button', { name: 'Nộp bài phỏng vấn' })
  await waitFor(() => expect(finish).toBeEnabled())
  fireEvent.click(finish)
  const dialog = screen.getByRole('dialog', { name: 'Nộp bài phỏng vấn để chấm điểm' })
  expect(service.finishSession).not.toHaveBeenCalled()
  fireEvent.click(within(dialog).getByRole('button', { name: 'Xác nhận nộp' }))
  expect(await screen.findByRole('heading', { name: /Đã nộp/ })).toBeInTheDocument()
  expect(await screen.findByText('Đã chấm điểm xong')).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Đã nộp — đã chấm điểm' })).toBeInTheDocument()
  expect(screen.getAllByText(/Thời lượng video: 00:13/)).toHaveLength(2)
  expect(screen.getAllByText(/Thời gian trả lời:/)).toHaveLength(2)
  expect(service.finishSession).toHaveBeenCalledWith('session', {
    cvPublicId: 'cv',
    totalQuestions: 2,
    durationSeconds: expect.any(Number),
  })
  for (const track of tracks) expect(track.stop).toHaveBeenCalled()
})

test('submit failure freezes answers and exposes only session retry', async () => {
  const service = roomService()
  vi.mocked(service.finishSession).mockRejectedValueOnce({
    status: 500,
    message: 'Queue unavailable',
  })
  await openRoom(service)
  await saveVideo()
  await screen.findByRole('heading', { name: 'Second question' })
  await saveVideo()
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Nộp bài phỏng vấn' })).toBeEnabled(),
  )
  fireEvent.click(screen.getByRole('button', { name: 'Nộp bài phỏng vấn' }))
  fireEvent.click(
    within(screen.getByRole('dialog', { name: 'Nộp bài phỏng vấn để chấm điểm' })).getByRole(
      'button',
      {
        name: 'Xác nhận nộp',
      },
    ),
  )
  expect(
    await screen.findByText('Queue unavailable', { selector: 'p[role="alert"]' }),
  ).toBeInTheDocument()
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Thử nộp bài lại' }))
  await screen.findByRole('heading', { name: /Đã nộp/ })
  expect(service.finishSession).toHaveBeenCalledTimes(2)
  expect(service.uploadAnswerVideo).toHaveBeenCalledTimes(2)
})

test('lobby keeps the clock stopped until camera and micro are allowed', async () => {
  const { getUserMedia } = mockMediaDevices()
  getUserMedia.mockRejectedValue(new DOMException('Denied', 'NotAllowedError'))
  renderLobby(roomService())
  const start = await screen.findByRole('button', { name: 'Bắt đầu phỏng vấn' })
  fireEvent.click(screen.getByRole('button', { name: 'Bật camera và micro' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Chưa được cấp quyền')
  expect(start).toBeDisabled()
  fireEvent.click(start)
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Tiếp tục bằng chữ' })).not.toBeInTheDocument()
})

test('pending device permission in the room can be canceled while notes stay editable', async () => {
  const { getUserMedia } = mockMediaDevices()
  const service = roomService()
  await openRoom(service)
  // Tắt thiết bị giữa buổi rồi bật lại, lần xin quyền này treo chờ người dùng.
  fireEvent.click(screen.getByRole('button', { name: 'Tắt camera và micro' }))
  const enable = await screen.findByRole('button', { name: 'Bật camera và micro' })
  const pending = deferred<MediaStream>()
  getUserMedia.mockReturnValueOnce(pending.promise)
  fireEvent.click(enable)
  expect(screen.getByRole('textbox')).toBeEnabled()
  expect(screen.getByRole('button', { name: 'Hủy yêu cầu thiết bị' })).toBeEnabled()
  expect(screen.getByRole('button', { name: 'Nộp câu trả lời' })).toBeDisabled()
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'draft during permission' } })
  fireEvent.click(screen.getByRole('button', { name: 'Hủy yêu cầu thiết bị' }))
  await screen.findByRole('button', { name: 'Bật camera và micro' })
  const lateTracks = [{ stop: vi.fn() }, { stop: vi.fn() }]
  await act(async () => {
    pending.resolve({ getTracks: () => lateTracks } as unknown as MediaStream)
  })
  for (const track of lateTracks) expect(track.stop).toHaveBeenCalled()
  expect(screen.getByRole('textbox')).toHaveValue('draft during permission')
  expect(service.getAnswerSignedParams).not.toHaveBeenCalled()
})

test('links to history detail when a real UUID session completes', async () => {
  const realId = '3f1c2b9e-8a4d-4f6b-9c1e-2d7a5b0e4f11'
  const realService = roomService()
  vi.mocked(realService.getScoringJobStatus).mockResolvedValue({
    jobId: 'job',
    sessionId: realId,
    status: 'COMPLETED',
    createdAt: '2026-10-12',
    completedAt: '2026-10-12',
  })

  await openRoom(realService, realId)
  await saveVideo()
  await screen.findByRole('heading', { name: 'Second question' })
  await saveVideo()
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Nộp bài phỏng vấn' })).toBeEnabled(),
  )
  fireEvent.click(screen.getByRole('button', { name: 'Nộp bài phỏng vấn' }))
  fireEvent.click(
    within(screen.getByRole('dialog', { name: 'Nộp bài phỏng vấn để chấm điểm' })).getByRole(
      'button',
      { name: 'Xác nhận nộp' },
    ),
  )

  const link = await screen.findByRole('link', { name: 'Xem kết quả chi tiết' })
  expect(link).toHaveAttribute('href', `/history/${realId}`)
})

test('omits the history detail link when the demo room completes scoring', async () => {
  const demoService = roomService()
  vi.mocked(demoService.getScoringJobStatus).mockResolvedValue({
    jobId: 'job',
    sessionId: 'demo',
    status: 'COMPLETED',
    createdAt: '2026-10-12',
    completedAt: '2026-10-12',
  })

  await openRoom(demoService, 'demo')
  await saveVideo()
  await screen.findByRole('heading', { name: 'Second question' })
  await saveVideo()
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Nộp bài phỏng vấn' })).toBeEnabled(),
  )
  fireEvent.click(screen.getByRole('button', { name: 'Nộp bài phỏng vấn' }))
  fireEvent.click(
    within(screen.getByRole('dialog', { name: 'Nộp bài phỏng vấn để chấm điểm' })).getByRole(
      'button',
      { name: 'Xác nhận nộp' },
    ),
  )

  expect(await screen.findByText('Đã chấm điểm xong')).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Xem kết quả chi tiết' })).not.toBeInTheDocument()
  expect(screen.getByText(/Phiên demo đã chấm xong/)).toBeInTheDocument()
})

test('reopening the first question moves focus to it and marks it current', async () => {
  const service = roomService()
  vi.mocked(service.submitAnswer).mockRejectedValueOnce({
    status: 500,
    message: 'Save unavailable',
  })
  await openRoom(service)
  await saveVideo()
  await screen.findByText(/Save unavailable/, { selector: 'p[role="alert"]' })

  // Nút vừa bấm sẽ biến mất, nên focus phải được chuyển đi chứ không rơi về body.
  const open = screen.getByRole('button', { name: 'Mở câu 1' })
  open.focus()
  fireEvent.click(open)

  expect(screen.getByRole('region', { name: 'Câu hỏi hiện tại' }).parentElement).toHaveFocus()
  const steps = within(screen.getByRole('list', { name: 'Tiến độ câu hỏi' })).getAllByRole(
    'listitem',
  )
  expect(steps[0]).toHaveAttribute('aria-current', 'step')
  expect(steps[0]).toHaveTextContent('chưa lưu được')
})

test('on a narrow screen the next question scrolls the camera back under it', async () => {
  vi.stubGlobal('matchMedia', () => ({
    matches: true,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
  const scrollIntoView = vi.fn()
  Element.prototype.scrollIntoView = scrollIntoView
  await openRoom(roomService())
  scrollIntoView.mockClear()

  await saveVideo()
  await screen.findByRole('heading', { name: 'Second question' })

  expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start' })
  Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
})

test('retrying from the list keeps keyboard focus there, even after the list empties', async () => {
  const service = roomService()
  const retry = deferred<Answer>()
  vi.mocked(service.submitAnswer)
    .mockRejectedValueOnce({ status: 500, message: 'Save unavailable' })
    .mockReturnValueOnce(retry.promise)
  await openRoom(service)
  await saveVideo()
  await screen.findByText(/Save unavailable/, { selector: 'p[role="alert"]' })

  const button = screen.getByRole('button', { name: 'Thử lại câu 1' })
  button.focus()
  fireEvent.click(button)

  const list = screen.getByRole('list', { name: 'Câu trả lời đang tải lên' })
  expect(document.activeElement).not.toBe(document.body)
  expect(document.activeElement).toContainElement(list)

  await act(async () => {
    retry.resolve(answer)
  })
  await waitFor(() => expect(list).not.toBeInTheDocument())
  expect(document.activeElement).not.toBe(document.body)
})

test('the lobby puts the camera first, and starting does not remount it', async () => {
  renderLobby(roomService())
  const lobby = await screen.findByRole('heading', { name: 'Phòng chờ' })
  const camera = screen.getByRole('region', { name: 'Camera và bản ghi' })
  expect(camera.compareDocumentPosition(lobby)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)

  fireEvent.click(screen.getByRole('button', { name: 'Bật camera và micro' }))
  const start = screen.getByRole('button', { name: 'Bắt đầu phỏng vấn' })
  await waitFor(() => expect(start).toBeEnabled())
  fireEvent.click(start)

  const question = screen.getByRole('region', { name: 'Câu hỏi hiện tại' })
  expect(screen.getByRole('region', { name: 'Camera và bản ghi' })).toBe(camera)
  expect(question.compareDocumentPosition(camera)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
})

test('while scoring runs the screen says how long it takes', async () => {
  const service = roomService()
  vi.mocked(service.getScoringJobStatus).mockResolvedValue({
    jobId: 'job',
    sessionId: 'session',
    status: 'PROCESSING',
    createdAt: '2026-10-12',
    completedAt: null,
  })
  await openRoom(service)
  await saveVideo()
  await screen.findByRole('heading', { name: 'Second question' })
  await saveVideo()
  const finish = screen.getByRole('button', { name: 'Nộp bài phỏng vấn' })
  await waitFor(() => expect(finish).toBeEnabled())
  fireEvent.click(finish)
  fireEvent.click(screen.getByRole('button', { name: 'Xác nhận nộp' }))

  expect(await screen.findByText(/thường mất vài phút/)).toBeInTheDocument()
  expect(screen.queryByText(/Theo dõi tiến độ/)).not.toBeInTheDocument()
})
