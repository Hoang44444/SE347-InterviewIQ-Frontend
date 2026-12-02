import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { IntegrityStatus } from './IntegrityStatus'

test('shows a short monitoring label and keeps the explanation collapsed', () => {
  render(<IntegrityStatus activeTypes={[]} violationCount={0} detectorState="ready" />)
  expect(screen.getByText('Đang giám sát')).toBeInTheDocument()
  expect(screen.getByText('Hệ thống ghi nhận gì?').closest('details')).not.toHaveAttribute('open')
  expect(screen.queryByRole('status')).not.toBeInTheDocument()
})

test('explains when only tab and fullscreen changes are recorded', () => {
  render(<IntegrityStatus activeTypes={[]} violationCount={0} detectorState="unavailable" />)
  expect(screen.getByText('Chỉ ghi nhận rời tab và thoát toàn màn hình')).toBeInTheDocument()
})

test('announces active alerts and the violation count', () => {
  render(<IntegrityStatus activeTypes={['TAB_HIDDEN']} violationCount={2} detectorState="ready" />)
  expect(screen.getByText('2 lần vi phạm')).toBeInTheDocument()
  expect(screen.getByRole('status')).toHaveTextContent('Đã ghi nhận 2 lần vi phạm trong buổi này.')
})
