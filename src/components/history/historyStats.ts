import type { InterviewHistoryItem } from '@/types/history'

/** Buổi đã có điểm tổng. Điểm 0 là một kết quả thật nên chỉ loại null. */
export function scoredItems(items: InterviewHistoryItem[]): InterviewHistoryItem[] {
  return items.filter((item) => item.overallScore !== null)
}

export interface HistoryStats {
  scoredCount: number
  average: number | null
  best: number | null
  /** Điểm các buổi đã chấm, cũ nhất trước, để vẽ đường điểm. */
  trail: { id: string; title: string; score: number }[]
  /** Buổi mới nhất so với buổi chấm liền trước nó; null khi chưa đủ hai buổi. */
  latestDelta: number | null
}

/**
 * Thống kê chỉ tính trên các buổi đang có trong tay (một trang của danh sách), vì API không
 * trả tổng số buổi hay điểm trung bình toàn bộ. Danh sách vào là mới nhất trước.
 */
export function computeHistoryStats(items: InterviewHistoryItem[]): HistoryStats {
  const scored = scoredItems(items)
  const scores = scored.map((item) => item.overallScore as number)
  const total = scores.reduce((sum, score) => sum + score, 0)
  return {
    scoredCount: scored.length,
    average: scores.length > 0 ? total / scores.length : null,
    best: scores.length > 0 ? Math.max(...scores) : null,
    trail: [...scored].reverse().map((item) => ({
      id: item.id,
      title: item.title,
      score: item.overallScore as number,
    })),
    latestDelta: scores.length > 1 ? scores[0] - scores[1] : null,
  }
}

/**
 * Chênh lệch điểm của từng buổi so với buổi đã chấm liền trước nó trong cùng danh sách
 * (buổi cũ hơn). Buổi chưa chấm và buổi cũ nhất đang có không có chênh lệch.
 */
export function deltaById(items: InterviewHistoryItem[]): Map<string, number> {
  const scored = scoredItems(items)
  const deltas = new Map<string, number>()
  for (let index = 0; index < scored.length - 1; index += 1) {
    deltas.set(
      scored[index].id,
      (scored[index].overallScore as number) - (scored[index + 1].overallScore as number),
    )
  }
  return deltas
}

export interface MonthGroup {
  key: string
  label: string
  items: InterviewHistoryItem[]
}

/** Gom theo tháng của `createdAt` (giờ địa phương), giữ nguyên thứ tự backend trả về. */
export function groupByMonth(items: InterviewHistoryItem[]): MonthGroup[] {
  const groups: MonthGroup[] = []
  for (const item of items) {
    const date = new Date(item.createdAt)
    const isValid = !Number.isNaN(date.getTime())
    const key = isValid ? `${date.getFullYear()}-${date.getMonth() + 1}` : 'unknown'
    const label = isValid ? `Tháng ${date.getMonth() + 1}, ${date.getFullYear()}` : 'Chưa rõ ngày'
    const last = groups[groups.length - 1]
    if (last && last.key === key) last.items.push(item)
    else groups.push({ key, label, items: [item] })
  }
  return groups
}
