import { act, render } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { useAutoScrollIntoView } from './useAutoScrollIntoView'

const scrollIntoView = vi.fn()

function Target({ ready }: { ready: boolean }) {
  const ref = useAutoScrollIntoView<HTMLDivElement>(ready)
  return <div ref={ref} />
}

beforeEach(() => {
  vi.useFakeTimers()
  scrollIntoView.mockClear()
  HTMLElement.prototype.scrollIntoView = scrollIntoView
  // Phần tử nằm dưới mép màn hình, cần lướt tới mới thấy.
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    top: 2000,
    bottom: 2400,
  } as DOMRect)
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

test('lướt tới một lần khi dữ liệu sẵn sàng, đổi dữ liệu sau đó thì không lướt nữa', () => {
  const { rerender } = render(<Target ready={false} />)
  act(() => vi.runAllTimers())
  expect(scrollIntoView).not.toHaveBeenCalled()

  rerender(<Target ready />)
  act(() => vi.runAllTimers())
  expect(scrollIntoView).toHaveBeenCalledTimes(1)
  expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })

  rerender(<Target ready={false} />)
  rerender(<Target ready />)
  act(() => vi.runAllTimers())
  expect(scrollIntoView).toHaveBeenCalledTimes(1)
})

test('không lướt khi phần tử đã nằm trọn trong màn hình', () => {
  vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockReturnValue({
    top: 100,
    bottom: 400,
  } as DOMRect)

  render(<Target ready />)
  act(() => vi.runAllTimers())
  expect(scrollIntoView).not.toHaveBeenCalled()
})
