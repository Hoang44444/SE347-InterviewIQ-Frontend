import { render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'

import { ScoringStepper } from './ScoringStepper'

function stepText(name: string) {
  return within(screen.getByRole('list', { name: 'Tiến trình nộp bài' }))
    .getByText(name)
    .closest('li')!
}

test('marks the submit step as current until the submission is accepted', () => {
  render(<ScoringStepper isSubmitted={false} isSubmitting scoring="waiting" />)
  expect(stepText('Chốt bài')).toHaveTextContent('xong')
  expect(stepText('Nộp bài')).toHaveTextContent('đang làm')
  expect(stepText('Chấm điểm')).toHaveTextContent('chưa tới')
})

test.each([
  ['running', 'đang làm'],
  ['done', 'xong'],
  ['failed', 'thất bại'],
] as const)('shows the scoring step as %s once submitted', (scoring, label) => {
  render(<ScoringStepper isSubmitted isSubmitting={false} scoring={scoring} />)
  expect(stepText('Nộp bài')).toHaveTextContent('xong')
  expect(stepText('Chấm điểm')).toHaveTextContent(label)
})
