import type { InterviewStats } from '@/types/dashboard'
import { formatScore } from '@/utils/format'

/** "+0,6", "-0,5", "0": chênh lệch điểm có dấu, viết số kiểu Việt Nam. */
export function formatDelta(value: number): string {
  return value > 0 ? `+${formatScore(value)}` : formatScore(value)
}

/**
 * Câu dẫn dưới lời chào, chỉ nói điều dữ liệu có: buổi gần nhất và chênh lệch so với buổi liền
 * trước. Chưa có buổi nào (comparison null) thì không có câu nào để nói.
 */
export function dashboardLead(stats: InterviewStats): string | null {
  const comparison = stats.comparison
  if (!comparison) return null

  const latest = `${formatScore(comparison.latest.overallScore)}/${stats.maxScore}`
  if (!comparison.previous || !comparison.delta) {
    return `Buổi gần nhất của bạn được ${latest}.`
  }

  const delta = comparison.delta.overallScore
  const amount = formatScore(Math.abs(delta))
  // Làm tròn một chữ số như cách hiển thị: chênh 0,04 thì người dùng thấy "0".
  if (Math.abs(delta) < 0.05) {
    return `Buổi gần nhất của bạn được ${latest}, bằng buổi liền trước.`
  }
  return `Buổi gần nhất của bạn được ${latest}, ${delta > 0 ? 'cao' : 'thấp'} hơn ${amount} điểm so với buổi liền trước.`
}
