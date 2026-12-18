import { EMOTION_META, EMOTION_ORDER } from '@/constants/scoring'
import type { EmotionLabel, EmotionSummary } from '@/types/scoring'

export interface EmotionSegment {
  emotion: EmotionLabel
  label: string
  /** Độ rộng đúng, dùng cho thanh: các đoạn cộng lại luôn bằng 100. */
  widthPercent: number
  /** Số nguyên để đọc ra chữ. */
  percent: number
}

/** Chia phân bố cảm xúc của một câu thành các đoạn theo thứ tự cố định. Không có dữ liệu thì rỗng. */
export function getEmotionSegments(summary: EmotionSummary | null): EmotionSegment[] {
  if (!summary) return []

  const entries = EMOTION_ORDER.map((emotion) => ({
    emotion,
    weight: Math.max(0, Number(summary.distribution[emotion] ?? 0)),
  })).filter((entry) => entry.weight > 0)

  const total = entries.reduce((sum, entry) => sum + entry.weight, 0)
  if (total <= 0) return []

  return entries.map((entry) => {
    const exactPercent = (entry.weight / total) * 100
    return {
      emotion: entry.emotion,
      label: EMOTION_META[entry.emotion].label,
      widthPercent: exactPercent,
      percent: Math.round(exactPercent),
    }
  })
}
