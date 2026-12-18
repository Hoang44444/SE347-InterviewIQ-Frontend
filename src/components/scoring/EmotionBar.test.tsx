import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { EmotionBar, EmotionBreakdown } from './EmotionBar'
import { getEmotionSegments } from './emotionSegments'

import type { EmotionSummary } from '@/types/scoring'

test('không có dữ liệu thì không có đoạn nào: thiếu, toàn số 0 hoặc null', () => {
  expect(getEmotionSegments(null)).toEqual([])
  expect(getEmotionSegments({ dominant: 'neutral', distribution: {} })).toEqual([])
  expect(
    getEmotionSegments({ dominant: 'neutral', distribution: { neutral: 0, positive: 0 } }),
  ).toEqual([])
})

test('độ rộng các đoạn cộng đúng 100% kể cả khi chia ba không đều', () => {
  const summary: EmotionSummary = {
    dominant: 'positive',
    distribution: { positive: 1, neutral: 1, surprised: 1 },
  }
  const segments = getEmotionSegments(summary)
  const { container } = render(<EmotionBar segments={segments} />)

  const nodes = container.querySelectorAll<HTMLDivElement>('div[aria-hidden] > div')
  const total = Array.from(nodes).reduce(
    (sum, node) => sum + Number.parseFloat(node.style.width),
    0,
  )

  expect(nodes).toHaveLength(3)
  expect(total).toBeCloseTo(100, 5)
})

test('đoạn đi theo thứ tự cố định để các câu so sánh được với nhau', () => {
  const segments = getEmotionSegments({
    dominant: 'happy',
    distribution: { happy: 0.2, positive: 0.5, neutral: 0.3 },
  })

  expect(segments.map((segment) => segment.emotion)).toEqual(['positive', 'neutral', 'happy'])
})

test('nói phần trăm bằng chữ, gồm nhãn tích cực của phân tích MediaPipe', () => {
  render(
    <EmotionBreakdown
      summary={{ dominant: 'positive', distribution: { positive: 0.6, neutral: 0.4 } }}
    />,
  )

  expect(screen.getByText('Tích cực 60%')).toBeInTheDocument()
  expect(screen.getByText('Bình thản 40%')).toBeInTheDocument()
  expect(
    screen.getByText('Biểu cảm chỉ là tín hiệu tham khảo, không dùng để kết luận năng lực.'),
  ).toBeInTheDocument()
})

test('câu không có dữ liệu biểu cảm nói rõ thay vì để trống', () => {
  render(<EmotionBreakdown summary={null} />)

  expect(screen.getByText('Câu này không có dữ liệu biểu cảm.')).toBeInTheDocument()
})
