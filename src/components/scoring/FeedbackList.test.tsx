import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { FeedbackList } from './FeedbackList'

import type { SessionSummary } from '@/types/scoring'

const summary: SessionSummary = {
  publicId: '660e8400-e29b-41d4-a716-446655440000',
  overallFeedback: 'Ứng viên có tư duy hệ thống và nền tảng backend tốt.',
  strengths: [
    {
      category: 'TECHNICAL_KNOWLEDGE',
      title: 'Nắm vững Clean Architecture',
      description: 'Giải thích rõ ràng cách phân tầng và DI.',
    },
  ],
  improvements: [
    {
      category: 'COMMUNICATION',
      title: 'Trình bày súc tích hơn',
      description: 'Nên nêu kết quả trước khi đi vào chi tiết.',
      suggestion: 'Áp dụng mô hình STAR.',
    },
  ],
  scoringModel: 'gemini-3.8-flash',
  promptVersion: 'v2.0',
  generatedAt: '2026-11-20T09:00:00.000Z',
}

test('hiện lời tổng kết, hai nhóm nhận xét với nhãn danh mục, gợi ý và dòng metadata', () => {
  render(<FeedbackList summary={summary} scoredAt="2026-11-20T09:00:00.000Z" />)

  expect(
    screen.getByText('Ứng viên có tư duy hệ thống và nền tảng backend tốt.'),
  ).toBeInTheDocument()
  expect(screen.getByRole('region', { name: 'Điểm mạnh' })).toHaveTextContent(
    'Nắm vững Clean Architecture',
  )
  expect(screen.getByRole('region', { name: 'Cần cải thiện' })).toHaveTextContent(
    'Trình bày súc tích hơn',
  )
  expect(screen.getByText('Kiến thức chuyên môn')).toBeInTheDocument()
  expect(screen.getByText('Giao tiếp')).toBeInTheDocument()
  expect(screen.getByText('Áp dụng mô hình STAR.')).toBeInTheDocument()
  expect(screen.getByText(/gemini-3\.8-flash · v2\.0/)).toBeInTheDocument()
})

test('nhóm trống nói rõ là chưa có, không để một cột hụt', () => {
  render(
    <FeedbackList
      summary={{ ...summary, strengths: [], improvements: [] }}
      scoredAt="2026-11-20T09:00:00.000Z"
    />,
  )

  expect(screen.getByText('Chưa có điểm mạnh nào được ghi nhận.')).toBeInTheDocument()
  expect(screen.getByText('Chưa có mục nào cần cải thiện được ghi nhận.')).toBeInTheDocument()
})
