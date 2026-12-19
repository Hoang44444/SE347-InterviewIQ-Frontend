import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, test, vi } from 'vitest'

import { AdminQuestionBankPage } from './AdminQuestionBankPage'

import { ToastProvider } from '@/contexts/ToastProvider'
import { systemQuestionBankService } from '@/services/systemQuestionBankService'
import { bankPage } from '@/test/questionBankFixtures'
import type { AdminSystemQuestion } from '@/types/systemQuestionBank'

afterEach(() => vi.restoreAllMocks())

const rows: AdminSystemQuestion[] = [
  {
    id: '00000000-0000-4000-8000-0000000000a1',
    content: 'Giải thích event loop trong Node.js.',
    domain: 'TECHNICAL',
    difficulty: 'MEDIUM',
    createdAt: '2026-12-18T08:00:00.000Z',
    updatedAt: '2026-12-19T08:30:00.000Z',
    createdByEmail: 'admin@example.com',
  },
  {
    id: '00000000-0000-4000-8000-0000000000a2',
    content: 'Kể về một lần bạn thất bại.',
    domain: 'BEHAVIORAL',
    difficulty: 'EASY',
    createdAt: '2026-12-17T08:00:00.000Z',
    updatedAt: '2026-12-17T08:00:00.000Z',
    createdByEmail: null,
  },
]

function renderPage() {
  const list = vi
    .spyOn(systemQuestionBankService, 'adminList')
    .mockResolvedValue(bankPage(rows) as never)
  render(
    <MemoryRouter>
      <ToastProvider>
        <AdminQuestionBankPage />
      </ToastProvider>
    </MemoryRouter>,
  )
  return list
}

test('lists the shared questions as a table with creator and update time', async () => {
  renderPage()
  await screen.findByText(rows[0].content)

  const table = screen.getByRole('table')
  expect(within(table).getAllByRole('row')).toHaveLength(3) // header + 2
  expect(table).toHaveTextContent('admin@example.com')
  expect(table).toHaveTextContent('Đã xoá tài khoản')
  expect(table).toHaveTextContent('Kỹ thuật')
  expect(table).toHaveTextContent('Dễ')
})

test('shows an error with a retry button when the list fails', async () => {
  const list = vi
    .spyOn(systemQuestionBankService, 'adminList')
    .mockRejectedValueOnce({ status: 500, message: 'x' })
    .mockResolvedValue(bankPage(rows) as never)
  render(
    <MemoryRouter>
      <ToastProvider>
        <AdminQuestionBankPage />
      </ToastProvider>
    </MemoryRouter>,
  )
  expect(await screen.findByRole('alert')).toHaveTextContent('Máy chủ đang gặp sự cố')
  fireEvent.click(screen.getByRole('button', { name: 'Tải lại' }))
  await screen.findByText(rows[0].content)
  expect(list).toHaveBeenCalledTimes(2)
})

test('an empty bank invites the admin to add the first question', async () => {
  vi.spyOn(systemQuestionBankService, 'adminList').mockResolvedValue(bankPage([]) as never)
  render(
    <MemoryRouter>
      <ToastProvider>
        <AdminQuestionBankPage />
      </ToastProvider>
    </MemoryRouter>,
  )
  expect(await screen.findByText('Ngân hàng chung chưa có câu nào')).toBeInTheDocument()
})

test('create sends the typed question, toasts and reloads the table', async () => {
  const list = renderPage()
  const create = vi
    .spyOn(systemQuestionBankService, 'create')
    .mockResolvedValue({ ...rows[0], id: 'new' })
  await screen.findByText(rows[0].content)

  fireEvent.click(screen.getAllByRole('button', { name: 'Thêm câu hỏi' })[0])
  const dialog = screen.getByRole('dialog')
  const submit = within(dialog).getByRole('button', { name: 'Thêm câu hỏi' })
  expect(submit).toBeDisabled()

  fireEvent.change(within(dialog).getByLabelText(/Nội dung câu hỏi/), {
    target: { value: '  Câu hỏi mới  ' },
  })
  expect(dialog).toHaveTextContent('15/500')
  fireEvent.change(within(dialog).getByLabelText('Độ khó'), { target: { value: 'HARD' } })
  fireEvent.click(submit)

  await waitFor(() =>
    expect(create).toHaveBeenCalledWith({
      content: 'Câu hỏi mới',
      domain: 'TECHNICAL',
      difficulty: 'HARD',
    }),
  )
  expect(await screen.findByText('Đã thêm câu hỏi vào ngân hàng chung')).toBeInTheDocument()
  await waitFor(() => expect(list).toHaveBeenCalledTimes(2))
})

test('a 409 on create keeps the dialog open with a Vietnamese message', async () => {
  renderPage()
  vi.spyOn(systemQuestionBankService, 'create').mockRejectedValue({ status: 409, message: 'dup' })
  await screen.findByText(rows[0].content)

  fireEvent.click(screen.getAllByRole('button', { name: 'Thêm câu hỏi' })[0])
  const dialog = screen.getByRole('dialog')
  fireEvent.change(within(dialog).getByLabelText(/Nội dung câu hỏi/), {
    target: { value: 'Trùng' },
  })
  fireEvent.click(within(dialog).getByRole('button', { name: 'Thêm câu hỏi' }))

  expect(await within(dialog).findByRole('alert')).toHaveTextContent(
    'Câu hỏi này đã có trong ngân hàng chung.',
  )
})

test('a 400 shows the backend field messages under the field', async () => {
  renderPage()
  vi.spyOn(systemQuestionBankService, 'create').mockRejectedValue({
    status: 400,
    message: 'bad',
    errors: { content: ['content must be shorter'] },
  })
  await screen.findByText(rows[0].content)

  fireEvent.click(screen.getAllByRole('button', { name: 'Thêm câu hỏi' })[0])
  const dialog = screen.getByRole('dialog')
  fireEvent.change(within(dialog).getByLabelText(/Nội dung câu hỏi/), { target: { value: 'x' } })
  fireEvent.click(within(dialog).getByRole('button', { name: 'Thêm câu hỏi' }))

  expect(await within(dialog).findByText('content must be shorter')).toBeInTheDocument()
})

test('edit sends only the changed fields and cannot save without a change', async () => {
  renderPage()
  const update = vi
    .spyOn(systemQuestionBankService, 'update')
    .mockResolvedValue({ ...rows[0], difficulty: 'HARD' })
  await screen.findByText(rows[0].content)

  fireEvent.click(screen.getByRole('button', { name: `Sửa câu: ${rows[0].content}` }))
  const dialog = screen.getByRole('dialog')
  const save = within(dialog).getByRole('button', { name: 'Lưu thay đổi' })
  expect(save).toBeDisabled()

  fireEvent.change(within(dialog).getByLabelText('Độ khó'), { target: { value: 'HARD' } })
  fireEvent.click(save)

  await waitFor(() => expect(update).toHaveBeenCalledWith(rows[0].id, { difficulty: 'HARD' }))
  expect(await screen.findByText('Đã lưu thay đổi')).toBeInTheDocument()
})

test('delete asks first, then removes one question and toasts', async () => {
  const list = renderPage()
  const remove = vi.spyOn(systemQuestionBankService, 'remove').mockResolvedValue()
  await screen.findByText(rows[0].content)

  fireEvent.click(screen.getByRole('button', { name: `Xoá câu: ${rows[1].content}` }))
  const dialog = screen.getByRole('alertdialog')
  expect(remove).not.toHaveBeenCalled()
  fireEvent.click(within(dialog).getByRole('button', { name: 'Xoá câu hỏi' }))

  await waitFor(() => expect(remove).toHaveBeenCalledWith(rows[1].id))
  expect(await screen.findByText('Đã xoá câu hỏi khỏi ngân hàng chung')).toBeInTheDocument()
  await waitFor(() => expect(list).toHaveBeenCalledTimes(2))
})

test('cancelling the delete dialog sends nothing', async () => {
  renderPage()
  const remove = vi.spyOn(systemQuestionBankService, 'remove').mockResolvedValue()
  await screen.findByText(rows[0].content)

  fireEvent.click(screen.getByRole('button', { name: `Xoá câu: ${rows[0].content}` }))
  fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Huỷ' }))
  expect(remove).not.toHaveBeenCalled()
})

test('deleting a question that is already gone explains and reloads (404)', async () => {
  const list = renderPage()
  vi.spyOn(systemQuestionBankService, 'remove').mockRejectedValue({ status: 404, message: 'nf' })
  await screen.findByText(rows[0].content)

  fireEvent.click(screen.getByRole('button', { name: `Xoá câu: ${rows[0].content}` }))
  fireEvent.click(
    within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Xoá câu hỏi' }),
  )
  await waitFor(() => expect(list).toHaveBeenCalledTimes(2))
})
