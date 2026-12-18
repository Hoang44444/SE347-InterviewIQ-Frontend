import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { QuestionPanel } from './QuestionPanel'

import type { Question } from '@/types/interview'

function renderPanel(content: string) {
  const question: Question = { id: 'q1', content, domain: 'BEHAVIORAL', difficulty: 'EASY' }
  render(
    <QuestionPanel
      question={question}
      index={0}
      total={3}
      questionSeconds={5}
      isAnswered={false}
      mood="idle"
      caption=""
    />,
  )
  return screen.getByRole('heading', { level: 2 })
}

test('câu hỏi ngắn dùng chữ to, câu dài tối đa 500 ký tự hạ cỡ chữ', () => {
  const short = renderPanel('Giới thiệu bản thân.')
  expect(short.className).toContain('lg:text-3xl')
})

test('câu hỏi dài hạ cỡ chữ để không đẩy camera ra khỏi màn hình', () => {
  const long = renderPanel('a '.repeat(250).trim())
  expect(long.className).not.toContain('lg:text-3xl')
  expect(long.className).toContain('text-base')
})

test('backend chưa có thời gian gợi ý thì chỉ hiện thời gian đã trả lời, không có thanh', () => {
  renderPanel('Giới thiệu bản thân.')
  expect(screen.getByText('Thời gian trả lời')).toBeInTheDocument()
  expect(screen.getByText('00:05')).toBeInTheDocument()
})
