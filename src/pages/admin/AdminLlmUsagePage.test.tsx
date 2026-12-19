import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, expect, test, vi } from 'vitest'

import { AdminLlmUsagePage } from './AdminLlmUsagePage'

import { adminService } from '@/services/adminService'
import type { LlmUsageLog, LlmUsageLogPage, LlmUsageSummary } from '@/types/admin'

vi.mock('@/services/adminService', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/services/adminService')>()),
  adminService: {
    getLlmUsageSummary: vi.fn(),
    listLlmUsageLogs: vi.fn(),
    listUsers: vi.fn(),
  },
}))

const getSummary = vi.mocked(adminService.getLlmUsageSummary)
const listLogs = vi.mocked(adminService.listLlmUsageLogs)
const listUsers = vi.mocked(adminService.listUsers)

function summary(unpricedCalls = 0): LlmUsageSummary {
  return {
    from: '2026-12-01',
    to: '2026-12-03',
    days: 30,
    totals: {
      calls: 1200,
      failedCalls: 7,
      inputTokens: 345000,
      outputTokens: 67000,
      estimatedCostUsd: 1.2345,
      unpricedCalls,
    },
    byPurpose: [
      {
        key: 'cv_parse',
        calls: 10,
        failedCalls: 0,
        inputTokens: 1,
        outputTokens: 1,
        estimatedCostUsd: 0.1,
      },
      {
        key: 'mystery',
        calls: 2,
        failedCalls: 1,
        inputTokens: 1,
        outputTokens: 1,
        estimatedCostUsd: 0,
      },
    ],
    byModel: [
      {
        key: 'gemini/gemini-2.5-flash',
        calls: 12,
        failedCalls: 1,
        inputTokens: 2,
        outputTokens: 2,
        estimatedCostUsd: 0.1,
      },
    ],
    daily: [
      { day: '2026-12-01', calls: 0, inputTokens: 0, outputTokens: 0, estimatedCostUsd: 0 },
      { day: '2026-12-02', calls: 5, inputTokens: 10, outputTokens: 5, estimatedCostUsd: 0.01 },
      { day: '2026-12-03', calls: 10, inputTokens: 20, outputTokens: 5, estimatedCostUsd: 0.02 },
    ],
  }
}

const log = (id: number, success = true, user: LlmUsageLog['user'] = null): LlmUsageLog => ({
  id,
  createdAt: '2026-12-03T08:00:00.000Z',
  provider: 'groq',
  model: 'llama',
  purpose: 'scoring',
  inputTokens: 100,
  outputTokens: 50,
  latencyMs: 420,
  success,
  user,
  estimatedCostUsd: success ? 0.0012 : null,
})

function logPage(items: LlmUsageLog[], extra: Partial<LlmUsageLogPage> = {}): LlmUsageLogPage {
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
      <AdminLlmUsagePage />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  getSummary.mockReset()
  listLogs.mockReset()
  listUsers.mockReset()
  listLogs.mockResolvedValue(logPage([log(1), log(2, false)]))
})

test('shows totals, labelled estimate and breakdowns with friendly purposes', async () => {
  getSummary.mockResolvedValue(summary())
  renderPage()

  expect(await screen.findByText('$1.23')).toBeInTheDocument()
  expect(screen.getByText(/ước tính theo bảng giá tĩnh/)).toBeInTheDocument()
  expect(screen.queryByText(/chưa có giá/)).not.toBeInTheDocument()
  expect(
    within(screen.getByRole('table', { name: 'Theo mục đích' })).getByText('Phân tích CV'),
  ).toBeInTheDocument()
  expect(screen.getByText('mystery')).toBeInTheDocument()
  expect(screen.getByText('gemini/gemini-2.5-flash')).toBeInTheDocument()
  expect(screen.getAllByTestId('daily-bar')).toHaveLength(3)
  expect(getSummary).toHaveBeenCalledWith(30, '')
})

test('warns when some calls have no price yet', async () => {
  getSummary.mockResolvedValue(summary(4))
  renderPage()

  expect(await screen.findByText(/Có 4 lượt gọi chưa có giá/)).toBeInTheDocument()
})

test('reloads the summary for another range', async () => {
  getSummary.mockResolvedValue(summary())
  renderPage()
  await screen.findByText('$1.23')

  fireEvent.click(screen.getByLabelText('7 ngày'))

  await waitFor(() => expect(getSummary).toHaveBeenLastCalledWith(7, ''))
})

test('lists recent calls and filters them by result', async () => {
  getSummary.mockResolvedValue(summary())
  renderPage()
  expect(await screen.findByText('Thành công')).toBeInTheDocument()
  expect(listLogs).toHaveBeenCalledWith(1, { purpose: '', success: '', userId: '' })

  fireEvent.change(screen.getByLabelText('Kết quả'), { target: { value: 'false' } })

  await waitFor(() =>
    expect(listLogs).toHaveBeenLastCalledWith(1, { purpose: '', success: 'false', userId: '' }),
  )
})

test('shows an error for the summary and recovers on retry', async () => {
  getSummary.mockRejectedValueOnce({ status: 0, message: 'x' })
  getSummary.mockResolvedValue(summary())
  renderPage()

  const alert = await screen.findByText(/Chưa tải được số liệu/)
  expect(alert).toHaveTextContent('Không nhận được phản hồi')
  fireEvent.click(screen.getAllByRole('button', { name: 'Tải lại' })[0])

  expect(await screen.findByText('$1.23')).toBeInTheDocument()
})

test('shows the empty state when there are no calls', async () => {
  getSummary.mockResolvedValue(summary())
  listLogs.mockResolvedValue(logPage([]))
  renderPage()

  expect(await screen.findByText('Chưa có lượt gọi nào')).toBeInTheDocument()
})

const ana = { id: 'u-1', email: 'ana@example.com', fullName: 'Ana Nguyen' }

test('shows who made each call, and "Không rõ" when unknown', async () => {
  getSummary.mockResolvedValue(summary())
  listLogs.mockResolvedValue(logPage([log(1, true, ana), log(2)]))
  renderPage()

  const table = await screen.findByRole('table', { name: 'Các lượt gọi LLM gần đây' })
  expect(within(table).getByRole('columnheader', { name: 'Người dùng' })).toBeInTheDocument()
  expect(within(table).getByText('Ana Nguyen')).toBeInTheDocument()
  expect(within(table).getByText('ana@example.com')).toBeInTheDocument()
  expect(within(table).getByText('Không rõ')).toBeInTheDocument()
})

async function pickAna() {
  listUsers.mockResolvedValue({
    ...logPage([]),
    items: [{ ...ana, role: 'USER', createdAt: '2026-01-01T00:00:00.000Z' }],
  } as unknown as Awaited<ReturnType<typeof adminService.listUsers>>)
  fireEvent.change(screen.getByLabelText('Lọc theo người dùng'), { target: { value: 'ana' } })
  const choice = await screen.findByRole('button', { name: /Chọn Ana Nguyen/ })
  fireEvent.click(choice)
}

test('picking a user filters summary and logs from page 1, clearing goes back to everyone', async () => {
  getSummary.mockResolvedValue(summary())
  renderPage()
  await screen.findByText('$1.23')
  expect(screen.getByText('Tất cả người dùng')).toBeInTheDocument()

  await pickAna()

  await waitFor(() => expect(getSummary).toHaveBeenLastCalledWith(30, 'u-1'))
  expect(listLogs).toHaveBeenLastCalledWith(1, { purpose: '', success: '', userId: 'u-1' })
  expect(listUsers).toHaveBeenCalledWith(1, { search: 'ana', role: '' })
  expect(screen.queryByText('Tất cả người dùng')).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: /Bỏ lọc người dùng Ana Nguyen/ }))

  await waitFor(() => expect(getSummary).toHaveBeenLastCalledWith(30, ''))
  expect(listLogs).toHaveBeenLastCalledWith(1, { purpose: '', success: '', userId: '' })
  expect(screen.getByText('Tất cả người dùng')).toBeInTheDocument()
})

test('clicking a user name in the logs selects that user', async () => {
  getSummary.mockResolvedValue(summary())
  listLogs.mockResolvedValue(logPage([log(1, true, ana)]))
  renderPage()

  fireEvent.click(await screen.findByRole('button', { name: 'Lọc theo Ana Nguyen' }))

  await waitFor(() => expect(getSummary).toHaveBeenLastCalledWith(30, 'u-1'))
  expect(listLogs).toHaveBeenLastCalledWith(1, { purpose: '', success: '', userId: 'u-1' })
})

test('says so when no user matches the search', async () => {
  getSummary.mockResolvedValue(summary())
  listUsers.mockResolvedValue({ ...logPage([]) } as unknown as Awaited<
    ReturnType<typeof adminService.listUsers>
  >)
  renderPage()
  await screen.findByText('$1.23')

  fireEvent.change(screen.getByLabelText('Lọc theo người dùng'), { target: { value: 'zzz' } })

  expect(await screen.findByText('Không có người dùng nào khớp.')).toBeInTheDocument()
  await act(async () => {})
})
