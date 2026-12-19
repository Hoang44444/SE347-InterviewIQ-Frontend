import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, test, vi } from 'vitest'

import { QuestionBankPage } from './QuestionBankPage'

import { BANK_SEARCH_DEBOUNCE_MS } from '@/constants/questionBank'
import { ToastProvider } from '@/contexts/ToastProvider'
import { questionBankService } from '@/services/questionBankService'
import { deferred } from '@/test/interviewFixtures'
import { bankItems, bankPage } from '@/test/questionBankFixtures'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

function renderPage() {
  render(
    <MemoryRouter>
      <ToastProvider>
        <QuestionBankPage />
      </ToastProvider>
    </MemoryRouter>,
  )
}

const listRows = () =>
  within(screen.getByRole('list', { name: 'Danh sách câu hỏi' })).getAllByRole('button')
const reader = () => screen.getByRole('region', { name: 'Câu đang chọn' })
const domainGroup = () => screen.getByRole('radiogroup', { name: 'Lĩnh vực' })
const difficultyGroup = () => screen.getByRole('radiogroup', { name: 'Độ khó' })

test('shows a spinner then the items with domain, difficulty and date', async () => {
  vi.spyOn(questionBankService, 'list').mockResolvedValue(bankPage())
  renderPage()
  expect(screen.getByRole('status', { name: 'Đang tải ngân hàng câu hỏi' })).toBeInTheDocument()

  await screen.findAllByText(bankItems[0].content)
  // mỗi câu một dòng trong danh sách; khung đọc mở sẵn câu đầu tiên
  expect(listRows()).toHaveLength(4)
  expect(listRows()[0]).toHaveAttribute('aria-current', 'true')
  expect(reader()).toHaveTextContent(bankItems[0].content)
  expect(reader()).toHaveTextContent('Kỹ thuật')

  // chọn câu khác thì khung đọc đổi theo, kèm lĩnh vực, độ khó, ngày lưu
  fireEvent.click(listRows()[2])
  expect(reader()).toHaveTextContent(bankItems[2].content)
  expect(reader()).toHaveTextContent('Tình huống')
  expect(reader()).toHaveTextContent('Khó')
  expect(reader()).toHaveTextContent(/20 thg 11, 2026/)
  expect(listRows()[2]).toHaveAttribute('aria-current', 'true')
  // chỉ câu đang đọc có nút xoá; không có nút sửa vì API không hỗ trợ
  expect(screen.getAllByRole('button', { name: /^Xoá câu:/ })).toHaveLength(1)
  expect(screen.queryByRole('button', { name: /Sửa/ })).not.toBeInTheDocument()
})

test('an empty bank explains how to fill it', async () => {
  vi.spyOn(questionBankService, 'list').mockResolvedValue(bankPage([]))
  renderPage()
  expect(await screen.findByText('Ngân hàng chưa có câu nào')).toBeInTheDocument()
  expect(screen.getByText(/Lưu vào ngân hàng/)).toBeInTheDocument()
})

test('a load error offers a reload and keeps working after it', async () => {
  const list = vi
    .spyOn(questionBankService, 'list')
    .mockRejectedValueOnce({ status: 500, message: 'boom' })
    .mockResolvedValue(bankPage())
  renderPage()
  expect(await screen.findByRole('alert')).toHaveTextContent('Máy chủ đang gặp sự cố')
  fireEvent.click(screen.getByRole('button', { name: 'Tải lại' }))
  expect(await screen.findAllByText(bankItems[0].content)).not.toHaveLength(0)
  expect(list).toHaveBeenCalledTimes(2)
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

test('filters by domain and difficulty, sending only chosen values, and clears them', async () => {
  const list = vi.spyOn(questionBankService, 'list').mockResolvedValue(bankPage())
  renderPage()
  await screen.findAllByText(bankItems[0].content)
  // chưa lọc gì thì không treo nút xoá lọc
  expect(screen.queryByRole('button', { name: 'Xoá lọc' })).not.toBeInTheDocument()

  fireEvent.click(within(domainGroup()).getByRole('radio', { name: 'Kỹ thuật' }))
  await waitFor(() =>
    expect(list).toHaveBeenLastCalledWith(
      1,
      { domain: 'TECHNICAL', difficulty: '', search: '' },
      expect.any(Number),
    ),
  )
  fireEvent.click(within(difficultyGroup()).getByRole('radio', { name: 'Dễ' }))
  await waitFor(() =>
    expect(list).toHaveBeenLastCalledWith(
      1,
      { domain: 'TECHNICAL', difficulty: 'EASY', search: '' },
      expect.any(Number),
    ),
  )

  fireEvent.click(await screen.findByRole('button', { name: 'Xoá lọc' }))
  await waitFor(() =>
    expect(list).toHaveBeenLastCalledWith(
      1,
      { domain: '', difficulty: '', search: '' },
      expect.any(Number),
    ),
  )
  expect(within(domainGroup()).getByRole('radio', { name: 'Mọi lĩnh vực' })).toBeChecked()
  expect(within(difficultyGroup()).getByRole('radio', { name: 'Mọi mức' })).toBeChecked()
})

test('searching waits for the user to stop typing', async () => {
  const list = vi.spyOn(questionBankService, 'list').mockResolvedValue(bankPage())
  renderPage()
  await screen.findAllByText(bankItems[0].content)
  vi.useFakeTimers()

  const box = screen.getByLabelText('Tìm trong nội dung')
  fireEvent.change(box, { target: { value: 'lu' } })
  fireEvent.change(box, { target: { value: 'luồng' } })
  expect(list).toHaveBeenCalledTimes(1)
  await act(async () => {
    vi.advanceTimersByTime(BANK_SEARCH_DEBOUNCE_MS)
  })
  expect(list).toHaveBeenCalledTimes(2)
  expect(list).toHaveBeenLastCalledWith(
    1,
    { domain: '', difficulty: '', search: 'luồng' },
    expect.any(Number),
  )
})

test('changing a filter keeps the layout and the pills in place while the results load', async () => {
  const next = deferred<ReturnType<typeof bankPage>>()
  vi.spyOn(questionBankService, 'list')
    .mockResolvedValueOnce(bankPage())
    .mockReturnValue(next.promise)
  renderPage()
  await screen.findAllByText(bankItems[0].content)

  fireEvent.click(within(domainGroup()).getByRole('radio', { name: 'Tình huống' }))
  // không thay cả trang bằng skeleton: lọc vẫn bấm được, kết quả cũ còn đó trong lúc chờ
  expect(
    screen.queryByRole('status', { name: 'Đang tải ngân hàng câu hỏi' }),
  ).not.toBeInTheDocument()
  expect(within(domainGroup()).getByRole('radio', { name: 'Tình huống' })).toBeChecked()
  expect(reader()).toHaveTextContent(bankItems[0].content)

  await act(async () => next.resolve(bankPage([])))
  expect(await screen.findByText('Không có câu nào khớp bộ lọc')).toBeInTheDocument()
  expect(domainGroup()).toBeInTheDocument()
})

test('a filter with no match names it, and each condition can be dropped on its own', async () => {
  const list = vi
    .spyOn(questionBankService, 'list')
    .mockResolvedValueOnce(bankPage())
    .mockResolvedValue(bankPage([]))
  renderPage()
  await screen.findAllByText(bankItems[0].content)
  fireEvent.click(within(domainGroup()).getByRole('radio', { name: 'Tình huống' }))
  await waitFor(() => expect(list).toHaveBeenCalledTimes(2))
  fireEvent.click(within(difficultyGroup()).getByRole('radio', { name: 'Khó' }))

  expect(await screen.findByText(/thuộc lĩnh vực Tình huống, ở mức Khó/)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Bỏ lọc để xem tất cả' })).toBeInTheDocument()

  // bỏ riêng độ khó: lĩnh vực vẫn giữ
  fireEvent.click(screen.getByRole('button', { name: 'Bỏ điều kiện Khó' }))
  await waitFor(() =>
    expect(list).toHaveBeenLastCalledWith(
      1,
      { domain: 'SITUATIONAL', difficulty: '', search: '' },
      expect.any(Number),
    ),
  )
  expect(within(difficultyGroup()).getByRole('radio', { name: 'Mọi mức' })).toBeChecked()
})

test('paginates with previous and next and disables the edges', async () => {
  const list = vi
    .spyOn(questionBankService, 'list')
    .mockImplementation(async (pageNumber = 1) => bankPage(bankItems, pageNumber, 2))
  renderPage()
  await screen.findAllByText(bankItems[0].content)
  expect(screen.getByText('Trang 1 / 2')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Trang trước' })).toBeDisabled()

  fireEvent.click(screen.getByRole('button', { name: 'Trang sau' }))
  await screen.findByText('Trang 2 / 2')
  expect(list).toHaveBeenLastCalledWith(2, expect.anything(), expect.any(Number))
  expect(screen.getByRole('button', { name: 'Trang sau' })).toBeDisabled()

  fireEvent.click(screen.getByRole('button', { name: 'Trang trước' }))
  await screen.findByText('Trang 1 / 2')
})

test('delete asks for confirmation first and cancel sends nothing', async () => {
  vi.spyOn(questionBankService, 'list').mockResolvedValue(bankPage())
  const remove = vi.spyOn(questionBankService, 'remove').mockResolvedValue()
  renderPage()
  await screen.findAllByText(bankItems[0].content)

  fireEvent.click(screen.getByRole('button', { name: `Xoá câu: ${bankItems[0].content}` }))
  const dialog = screen.getByRole('alertdialog')
  expect(dialog).toHaveTextContent('không khôi phục được')
  // hộp xác nhận chỉ hỏi, không chép lại cả câu hỏi
  expect(dialog).not.toHaveTextContent(bankItems[0].content)
  fireEvent.click(within(dialog).getByRole('button', { name: 'Huỷ' }))
  expect(remove).not.toHaveBeenCalled()
})

test('confirming a delete sends one request even on a double click, then toasts and reloads', async () => {
  const list = vi.spyOn(questionBankService, 'list').mockResolvedValue(bankPage())
  const pending = deferred<void>()
  const remove = vi.spyOn(questionBankService, 'remove').mockReturnValue(pending.promise)
  renderPage()
  await screen.findAllByText(bankItems[0].content)

  fireEvent.click(listRows()[1])
  fireEvent.click(screen.getByRole('button', { name: `Xoá câu: ${bankItems[1].content}` }))
  const confirm = within(screen.getByRole('alertdialog')).getByRole('button', {
    name: 'Xoá câu hỏi',
  })
  fireEvent.click(confirm)
  fireEvent.click(confirm)
  expect(remove).toHaveBeenCalledTimes(1)
  expect(remove).toHaveBeenCalledWith(bankItems[1].id)
  // đang xoá thì khoá nút xoá, không cho gửi thêm
  for (const button of screen.getAllByRole('button', { name: /^Xoá câu:/ })) {
    expect(button).toBeDisabled()
  }

  await act(async () => pending.resolve())
  const toast = (await screen.findByText('Đã xoá câu hỏi khỏi ngân hàng')).closest(
    '[role="status"]',
  )
  // toast ngắn gọn: không kèm nội dung câu vừa xoá
  expect(toast).not.toHaveTextContent(bankItems[1].content)
  await waitFor(() => expect(list).toHaveBeenCalledTimes(2))
})

test('a failed delete keeps the dialog open with the error so the user can retry', async () => {
  vi.spyOn(questionBankService, 'list').mockResolvedValue(bankPage())
  const remove = vi
    .spyOn(questionBankService, 'remove')
    .mockRejectedValueOnce({ status: 500, message: 'x' })
    .mockResolvedValue()
  renderPage()
  await screen.findAllByText(bankItems[0].content)

  fireEvent.click(screen.getByRole('button', { name: `Xoá câu: ${bankItems[0].content}` }))
  fireEvent.click(
    within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Xoá câu hỏi' }),
  )
  expect(await within(screen.getByRole('alertdialog')).findByRole('alert')).toHaveTextContent(
    'Máy chủ đang gặp sự cố',
  )
  // danh sách vẫn nguyên
  expect(listRows()).toHaveLength(4)

  fireEvent.click(
    within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Xoá câu hỏi' }),
  )
  await waitFor(() => expect(remove).toHaveBeenCalledTimes(2))
})

test('the prev and next buttons walk through the questions and stop at the ends', async () => {
  vi.spyOn(questionBankService, 'list').mockResolvedValue(bankPage())
  renderPage()
  await screen.findAllByText(bankItems[0].content)

  const prev = screen.getByRole('button', { name: 'Câu trước' })
  const next = screen.getByRole('button', { name: 'Câu sau' })
  expect(prev).toBeDisabled()
  expect(reader()).toHaveTextContent('Câu 1 / 4')

  fireEvent.click(next)
  expect(reader()).toHaveTextContent('Câu 2 / 4')
  expect(listRows()[1]).toHaveAttribute('aria-current', 'true')
  expect(listRows()[0]).not.toHaveAttribute('aria-current')

  fireEvent.click(next)
  fireEvent.click(next)
  expect(reader()).toHaveTextContent('Câu 4 / 4')
  expect(next).toBeDisabled()

  fireEvent.click(prev)
  expect(reader()).toHaveTextContent('Câu 3 / 4')
})

test('arrow keys and j/k change the question, but not while typing in the search box', async () => {
  vi.spyOn(questionBankService, 'list').mockResolvedValue(bankPage())
  renderPage()
  await screen.findAllByText(bankItems[0].content)
  // Chờ effect gắn lại bộ nghe phím theo danh sách vừa tải, rồi mới bấm.
  await act(async () => {})

  fireEvent.keyDown(window, { key: 'ArrowDown' })
  expect(reader()).toHaveTextContent('Câu 2 / 4')
  fireEvent.keyDown(window, { key: 'j' })
  expect(reader()).toHaveTextContent('Câu 3 / 4')
  fireEvent.keyDown(window, { key: 'ArrowUp' })
  fireEvent.keyDown(window, { key: 'k' })
  expect(reader()).toHaveTextContent('Câu 1 / 4')

  // đang gõ trong ô tìm kiếm thì phím không chuyển câu
  const box = screen.getByLabelText('Tìm trong nội dung')
  fireEvent.keyDown(box, { key: 'ArrowDown' })
  expect(reader()).toHaveTextContent('Câu 1 / 4')
})
