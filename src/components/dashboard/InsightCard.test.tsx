import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, test, vi } from 'vitest'

import { InsightCard, type InsightCardProps } from './InsightCard'

import type { HistoryInsightState, InterviewStatsSession } from '@/types/dashboard'

const verdict = 'Qua 5 buổi luyện tập, bạn tiến bộ rõ rệt và liên tục.'
const rest =
  'Điểm tổng tăng dần từ 5.3 lên 6.1, 6, 7 và đạt 7.8 ở buổi gần nhất. Điểm trung bình đạt 6.4, ' +
  'nội dung 6.5, bám sát câu hỏi 6.7 và tự tin 6. Nền tảng kỹ thuật ổn định nhưng cần chú trọng ' +
  'kỹ năng diễn đạt để hoàn thiện phần trả lời hơn nữa.'

const state: HistoryInsightState = {
  completedSessions: 5,
  minCompletedSessions: 2,
  canGenerate: true,
  isStale: false,
  insight: {
    overallFeedback: `${verdict} ${rest}`,
    strengths: [
      { category: 'TECHNICAL_KNOWLEDGE', title: 'Nền tảng kỹ thuật vững', description: 'Ổn định' },
    ],
    weaknesses: [{ category: 'COMMUNICATION', title: 'Thiếu kết quả trong STAR', description: '' }],
    recommendations: [{ title: 'Chốt bằng một con số', description: 'Ví dụ tỷ lệ cải thiện' }],
    basedOnSessionCount: 5,
    generatedAt: '2026-12-18T09:13:00.000Z',
  },
}

function session(day: number, overallScore: number): InterviewStatsSession {
  return {
    id: `s-${day}`,
    title: `Buổi ${day}`,
    createdAt: `2026-12-${String(day).padStart(2, '0')}T00:00:00.000Z`,
    contentScore: overallScore,
    relevanceScore: overallScore,
    confidenceScore: overallScore,
    overallScore,
  }
}

function renderCard(props: Partial<InsightCardProps> = {}) {
  render(
    <MemoryRouter>
      <InsightCard
        state={state}
        isLoading={false}
        loadError=""
        onReload={vi.fn()}
        onRefresh={vi.fn()}
        isRefreshing={false}
        refreshError=""
        {...props}
      />
    </MemoryRouter>,
  )
}

/** Dòng lịch sử điểm tổng: một đoạn văn chia nhiều span, nên tìm theo nội dung cả đoạn. */
function scoreHistory() {
  return screen.queryByText(
    (_, element) => element?.tagName === 'P' && !!element.textContent?.startsWith('Điểm tổng'),
  )
}

test('mặc định chỉ hiện kết luận và tiêu đề; mở chi tiết mới thấy tóm tắt và mô tả', () => {
  renderCard()

  // Câu đầu làm kết luận, không cắt nhầm ở số thập phân như "5.3".
  expect(screen.getByText(verdict)).toBeInTheDocument()
  expect(screen.getByText('Nền tảng kỹ thuật vững')).toBeInTheDocument()
  expect(screen.queryByText(rest)).not.toBeInTheDocument()
  expect(screen.queryByText('Ví dụ tỷ lệ cải thiện')).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Xem phân tích chi tiết' }))
  expect(screen.getByText(rest)).toBeInTheDocument()
  expect(screen.getByText('Ổn định')).toBeInTheDocument()
  expect(screen.getByText('Ví dụ tỷ lệ cải thiện')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Thu gọn' })).toHaveAttribute('aria-expanded', 'true')
})

test('điểm tổng các buổi gần nhất hiện thành một dòng lịch sử, buổi mới nhất đậm', () => {
  renderCard({ trend: [session(1, 5.3), session(6, 7), session(12, 7.8)] })

  const line = scoreHistory()
  expect(line).toHaveTextContent(/5,3.*7.*7,8/)
  expect(screen.getByText('7,8')).toHaveClass('font-semibold')
})

test('kế hoạch buổi tới có lối mở buổi luyện mới', () => {
  renderCard()

  expect(screen.getByRole('link', { name: 'Luyện buổi mới' })).toHaveAttribute(
    'href',
    '/interviews/new',
  )
})

test('không có trend (đang lọc theo ngày) thì bỏ dòng lịch sử điểm, vẫn đủ ba phần nhận xét', () => {
  renderCard()

  expect(scoreHistory()).not.toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Đang làm tốt' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Cần cải thiện' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Buổi tới, hãy thử' })).toBeInTheDocument()
  expect(screen.getByText('Chốt bằng một con số')).toBeInTheDocument()
})
