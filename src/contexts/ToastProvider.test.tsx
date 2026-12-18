import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { ToastProvider } from './ToastProvider'

import { useToast } from '@/hooks/useToast'

function Trigger() {
  const toast = useToast()
  return (
    <button type="button" onClick={() => toast.success('Đã lưu')}>
      lưu
    </button>
  )
}

function renderToasts() {
  render(
    <ToastProvider>
      <Trigger />
    </ToastProvider>,
  )
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

test('toast tự ẩn sau thời gian mặc định', () => {
  renderToasts()
  fireEvent.click(screen.getByRole('button', { name: 'lưu' }))
  expect(screen.getByRole('status', { hidden: true })).toHaveTextContent('Đã lưu')

  act(() => {
    vi.advanceTimersByTime(4000 + 300)
  })
  expect(screen.queryByRole('status', { hidden: true })).not.toBeInTheDocument()
})

test('rê chuột vào toast thì dừng đồng hồ, rời đi mới chạy tiếp', () => {
  renderToasts()
  fireEvent.click(screen.getByRole('button', { name: 'lưu' }))
  const toast = screen.getByRole('status', { hidden: true })
  // jsdom không hỗ trợ popover nên vùng toast bị coi là ẩn: truy vấn kèm hidden.
  // Vùng sự kiện là phần tử cha của thẻ toast.
  const region = toast.parentElement as HTMLElement

  fireEvent.pointerEnter(region)
  act(() => {
    vi.advanceTimersByTime(10_000)
  })
  expect(screen.getByRole('status', { hidden: true })).toBeInTheDocument()

  fireEvent.pointerLeave(region)
  act(() => {
    vi.advanceTimersByTime(120 + 4000 + 300)
  })
  expect(screen.queryByRole('status', { hidden: true })).not.toBeInTheDocument()
})

test('nút đóng gỡ toast, chỉ giữ tối đa ba toast cùng lúc', () => {
  renderToasts()
  const trigger = screen.getByRole('button', { name: 'lưu' })
  for (let i = 0; i < 5; i += 1) fireEvent.click(trigger)
  expect(screen.getAllByRole('status', { hidden: true })).toHaveLength(3)

  fireEvent.click(screen.getAllByRole('button', { name: 'Đóng thông báo', hidden: true })[0])
  act(() => {
    vi.advanceTimersByTime(300)
  })
  expect(screen.getAllByRole('status', { hidden: true })).toHaveLength(2)
})
