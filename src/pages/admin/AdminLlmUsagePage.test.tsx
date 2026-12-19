import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, expect, test, vi } from 'vitest'

import { AdminLlmUsagePage } from './AdminLlmUsagePage'

import { adminService } from '@/services/adminService'
import type { LlmUsageLog, LlmUsageLogPage, LlmUsageSummary } from '@/types/admin'

vi.mock('@/services/adminService', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/services/adminService')>()),
  adminService: { getLlmUsageSummary: vi.fn(), listLlmUsageLogs: vi.fn() },
}))

const getSummary = vi.mocked(adminService.getLlmUsageSummary)
const listLogs = vi.mocked(adminService.listLlmUsageLogs)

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

const log = (id: number, success = true): LlmUsageLog => ({
  id,
  createdAt: '2026-12-03T08:00:00.000Z',
  provider: 'groq',
  model: 'llama',
  purpose: 'scoring',
  inputTokens: 100,
  outputTokens: 50,
  latencyMs: 420,
  success,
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
  expect(getSummary).toHaveBeenCalledWith(30)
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

  await waitFor(() => expect(getSummary).toHaveBeenLastCalledWith(7))
})

test('lists recent calls and filters them by result', async () => {
  getSummary.mockResolvedValue(summary())
  renderPage()
  expect(await screen.findByText('Thành công')).toBeInTheDocument()
  expect(listLogs).toHaveBeenCalledWith(1, { purpose: '', success: '' })

  fireEvent.change(screen.getByLabelText('Kết quả'), { target: { value: 'false' } })

  await waitFor(() =>
    expect(listLogs).toHaveBeenLastCalledWith(1, { purpose: '', success: 'false' }),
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
