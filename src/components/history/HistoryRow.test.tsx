import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, test } from 'vitest'

import { HistoryRow } from './HistoryRow'

import type { InterviewHistoryItem } from '@/types/history'

const completed: InterviewHistoryItem = {
  id: 'c1',
  title: 'Software Engineer Intern',
  status: 'COMPLETED',
  totalQuestions: 5,
  durationSeconds: 750,
  overallScore: 8.5,
  startedAt: '2026-12-16T09:00:00.000Z',
  completedAt: '2026-12-16T09:12:30.000Z',
  createdAt: '2026-12-16T08:58:00.000Z',
  isFlagged: false,
  cheatEventCount: 0,
}

const inProgress: InterviewHistoryItem = {
  ...completed,
  id: 'p1',
  title: 'Backend Developer',
  status: 'IN_PROGRESS',
  durationSeconds: null,
  overallScore: null,
  completedAt: null,
}

function renderRow(item: InterviewHistoryItem, delta?: number) {
  return render(
    <MemoryRouter>
      <table>
        <tbody>
          <HistoryRow item={item} delta={delta} onDelete={() => {}} />
        </tbody>
      </table>
    </MemoryRouter>,
  )
}

test('trạng thái hiện thành chip mang màu của trạng thái đó', () => {
  renderRow(completed)
  expect(screen.getByText('Hoàn thành')).toHaveClass('bg-success-50', 'text-success-700')
})

test('thanh điểm lấy màu theo dải điểm', () => {
  const { container, unmount } = renderRow(completed)
  expect(container.querySelector('.animate-bar-grow')).toHaveClass('bg-success-600')
  unmount()

  const { container: low } = renderRow({ ...completed, overallScore: 6 })
  expect(low.querySelector('.animate-bar-grow')).toHaveClass('bg-warning-600')
})

test('điểm tăng tô xanh, điểm giảm tô đỏ', () => {
  const { unmount } = renderRow(completed, 0.8)
  expect(screen.getByText(/so với trước/).parentElement).toHaveClass('text-success-700')
  unmount()

  renderRow(completed, -1)
  expect(screen.getByText(/so với trước/).parentElement).toHaveClass('text-danger-700')
})

test('buổi còn dở được tô nền và có nút chính để làm tiếp', () => {
  renderRow(inProgress)
  const action = screen.getByRole('link', { name: 'Tiếp tục' })
  expect(action).toHaveClass('bg-brand-600')
  expect(action.closest('tr')).toHaveClass('bg-info-50')
})

test('buổi đã xong giữ nút phụ và nền thường', () => {
  renderRow(completed)
  const action = screen.getByRole('link', { name: 'Xem kết quả' })
  expect(action).not.toHaveClass('bg-brand-600')
  expect(action.closest('tr')).not.toHaveClass('bg-info-50')
})
