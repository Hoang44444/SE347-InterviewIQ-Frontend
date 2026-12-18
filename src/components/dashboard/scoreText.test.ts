import { expect, test } from 'vitest'

import { dashboardLead, formatDelta } from './scoreText'

import type { InterviewStats, InterviewStatsSession } from '@/types/dashboard'

function session(overallScore: number): InterviewStatsSession {
  return {
    id: String(overallScore),
    title: 'Buổi',
    createdAt: '2026-10-01T08:00:00.000Z',
    contentScore: overallScore,
    relevanceScore: overallScore,
    confidenceScore: overallScore,
    overallScore,
  }
}

function stats(comparison: InterviewStats['comparison']): InterviewStats {
  return {
    maxScore: 10,
    completedSessions: comparison ? 2 : 0,
    answeredQuestions: 0,
    averages: null,
    best: null,
    trend: [],
    comparison,
  }
}

test('formatDelta có dấu cộng cho điểm tăng và dấu trừ cho điểm giảm', () => {
  expect(formatDelta(0.6)).toBe('+0,6')
  expect(formatDelta(-0.5)).toBe('-0,5')
  expect(formatDelta(0)).toBe('0')
})

test('chưa có buổi nào thì không có câu dẫn', () => {
  expect(dashboardLead(stats(null))).toBeNull()
})

test('mới có một buổi thì chỉ nói điểm, không so sánh', () => {
  const lead = dashboardLead(stats({ latest: session(7.8), previous: null, delta: null }))
  expect(lead).toBe('Buổi gần nhất của bạn được 7,8/10.')
})

test('điểm tăng, giảm và gần như bằng nhau đều có câu đúng', () => {
  const latest = session(7.8)
  const previous = session(7.2)
  const delta = (overallScore: number) => ({ ...latest, overallScore })
  expect(dashboardLead(stats({ latest, previous, delta: delta(0.6) }))).toBe(
    'Buổi gần nhất của bạn được 7,8/10, cao hơn 0,6 điểm so với buổi liền trước.',
  )
  expect(dashboardLead(stats({ latest, previous, delta: delta(-0.5) }))).toBe(
    'Buổi gần nhất của bạn được 7,8/10, thấp hơn 0,5 điểm so với buổi liền trước.',
  )
  expect(dashboardLead(stats({ latest, previous, delta: delta(0.04) }))).toBe(
    'Buổi gần nhất của bạn được 7,8/10, bằng buổi liền trước.',
  )
})
