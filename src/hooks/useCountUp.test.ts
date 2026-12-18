import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { useCountUp } from './useCountUp'

function stubMotion(reduce: boolean) {
  vi.stubGlobal('matchMedia', () => ({ matches: reduce }))
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

test('giảm chuyển động thì trả thẳng giá trị đích, không chạy số', () => {
  stubMotion(true)
  const { result } = renderHook(() => useCountUp(6.4))
  expect(result.current).toBe(6.4)
})

test('target null thì trả null', () => {
  stubMotion(false)
  const { result } = renderHook(() => useCountUp(null))
  expect(result.current).toBeNull()
})

test('không có matchMedia thì cũng trả thẳng giá trị đích', () => {
  const { result } = renderHook(() => useCountUp(6.4))
  expect(result.current).toBe(6.4)
})

test('lần đầu chạy từ 0 lên giá trị đích rồi dừng đúng ở đó', () => {
  stubMotion(false)
  const { result } = renderHook(() => useCountUp(6.4))
  expect(result.current).toBe(0)

  act(() => {
    vi.advanceTimersByTime(600)
  })
  expect(result.current).toBeGreaterThan(0)
  expect(result.current).toBeLessThan(6.4)

  act(() => {
    vi.advanceTimersByTime(2000)
  })
  expect(result.current).toBe(6.4)
})

test('đổi target thì chạy từ số đang hiện sang số mới, không về 0', () => {
  stubMotion(false)
  const { result, rerender } = renderHook(({ value }) => useCountUp(value), {
    initialProps: { value: 6.4 },
  })
  act(() => {
    vi.advanceTimersByTime(2000)
  })
  expect(result.current).toBe(6.4)

  rerender({ value: 5 })
  act(() => {
    vi.advanceTimersByTime(100)
  })
  expect(result.current).toBeGreaterThan(5)
  expect(result.current).toBeLessThanOrEqual(6.4)

  act(() => {
    vi.advanceTimersByTime(2000)
  })
  expect(result.current).toBe(5)
})
