import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, test, vi } from 'vitest'

import { PracticeBoard } from './PracticeBoard'
import { StageChip } from './StageChip'

import type { StageKey } from '@/constants/interviewStages'

const counts: Record<StageKey, number> = {
  CREATED: 1,
  IN_PROGRESS: 0,
  SUBMITTED: 0,
  SCORING: 2,
  COMPLETED: 3,
  PROBLEM: 0,
}

function setup(filter: StageKey | null = null) {
  const onFilter = vi.fn()
  render(
    <MemoryRouter>
      <PracticeBoard featured={null} counts={counts} filter={filter} onFilter={onFilter} isPaged />
    </MemoryRouter>,
  )
  return onFilter
}

test('shows how many sessions sit at each stage and hides the problem stage when empty', () => {
  setup()
  expect(screen.getByRole('button', { name: /Chấm/ })).toHaveTextContent('2')
  expect(screen.getByRole('button', { name: /Kết quả/ })).toHaveTextContent('3')
  expect(screen.queryByRole('button', { name: /Lỗi hoặc huỷ/ })).not.toBeInTheDocument()
  expect(screen.getByText('Tính trên trang này')).toBeInTheDocument()
})

test('an empty stage cannot be picked, a filled one toggles the filter', () => {
  const onFilter = setup()
  expect(screen.getByRole('button', { name: /Làm bài/ })).toBeDisabled()
  fireEvent.click(screen.getByRole('button', { name: /Chấm/ }))
  expect(onFilter).toHaveBeenCalledWith('SCORING')
})

test('the active stage can be cleared again', () => {
  const onFilter = setup('SCORING')
  expect(screen.getByRole('button', { name: /Chấm/ })).toHaveAttribute('aria-pressed', 'true')
  fireEvent.click(screen.getByRole('button', { name: 'Xem tất cả' }))
  expect(onFilter).toHaveBeenCalledWith(null)
})

test('the stage chip always names the status in words, including cancelled', () => {
  render(
    <>
      <StageChip status="COMPLETED" />
      <StageChip status="CANCELLED" />
    </>,
  )
  expect(screen.getByText('Hoàn thành')).toBeInTheDocument()
  expect(screen.getByText('Đã huỷ')).toBeInTheDocument()
})
