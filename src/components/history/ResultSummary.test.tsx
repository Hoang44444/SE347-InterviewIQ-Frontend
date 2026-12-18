import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { ResultSummary } from './ResultSummary'

import type { SessionScore } from '@/types/scoring'

const scores: SessionScore = {
  publicId: '550e8400-e29b-41d4-a716-446655440000',
  contentScore: 8.5,
  relevanceScore: 7.5,
  confidenceScore: 3.5,
  overallScore: 7.7,
  scoredAt: '2026-11-20T09:00:00.000Z',
}

test('hiện điểm tổng và đủ ba tiêu chí, mỗi tiêu chí kèm con số', () => {
  render(<ResultSummary scores={scores} />)

  expect(screen.getByText('7,7')).toBeInTheDocument()
  expect(screen.getByText('Điểm tổng 7,7 trên 10')).toBeInTheDocument()
  expect(screen.getByText('Chất lượng nội dung')).toBeInTheDocument()
  expect(screen.getByText('Độ phù hợp câu hỏi & CV/JD')).toBeInTheDocument()
  expect(screen.getByText('Phong thái & sự tự tin')).toBeInTheDocument()
  expect(screen.getByText('8,5')).toBeInTheDocument()
  expect(screen.getByText('7,5')).toBeInTheDocument()
  expect(screen.getByText('3,5')).toBeInTheDocument()
})
