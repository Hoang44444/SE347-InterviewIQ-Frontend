import { expect, test } from 'vitest'

import { computeHistoryStats, deltaById, groupByMonth } from './historyStats'

import type { InterviewHistoryItem } from '@/types/history'

function item(id: string, score: number | null, createdAt: string): InterviewHistoryItem {
  return {
    id,
    title: id,
    status: score === null ? 'CREATED' : 'COMPLETED',
    totalQuestions: 5,
    durationSeconds: null,
    overallScore: score,
    startedAt: null,
    completedAt: null,
    createdAt,
    isFlagged: false,
    cheatEventCount: 0,
  }
}

// Mới nhất trước, như backend trả về.
const items = [
  item('a', null, '2026-12-17T08:00:00'),
  item('b', 8, '2026-12-10T08:00:00'),
  item('c', 6, '2026-11-21T08:00:00'),
  item('d', 0, '2026-11-09T08:00:00'),
]

test('stats count a score of 0 as a real result and ignore unscored sessions', () => {
  const stats = computeHistoryStats(items)
  expect(stats.scoredCount).toBe(3)
  expect(stats.average).toBeCloseTo(14 / 3)
  expect(stats.best).toBe(8)
  expect(stats.trail.map((point) => point.id)).toEqual(['d', 'c', 'b'])
  expect(stats.latestDelta).toBe(2)
})

test('stats are empty, not zero, when nothing has been scored', () => {
  const stats = computeHistoryStats([item('a', null, '2026-12-17T08:00:00')])
  expect(stats).toMatchObject({ scoredCount: 0, average: null, best: null, latestDelta: null })
})

test('delta compares each scored session with the scored one before it, skipping unscored', () => {
  const deltas = deltaById(items)
  expect(deltas.get('b')).toBe(2)
  expect(deltas.get('c')).toBe(6)
  expect(deltas.has('a')).toBe(false)
  expect(deltas.has('d')).toBe(false)
})

test('groups by month in the given order', () => {
  expect(groupByMonth(items).map((group) => [group.label, group.items.length])).toEqual([
    ['Tháng 12, 2026', 2],
    ['Tháng 11, 2026', 2],
  ])
})
