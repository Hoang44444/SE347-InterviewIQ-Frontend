import { SCORE_CRITERIA } from '@/constants/scoring'
import type { InterviewStatsScores } from '@/types/dashboard'

export type ScoreKey = keyof InterviewStatsScores

export interface ScoreSeriesMeta {
  key: ScoreKey
  label: string
  /** Class cho đường/viền trong SVG. */
  strokeClass: string
  /** Class cho chấm điểm trong SVG. */
  fillClass: string
  /** Class cho ô màu trong chú thích (HTML). */
  swatchClass: string
  /** Bản cho nền xanh đêm: trắng đặc cho điểm tổng, trắng mờ cho ba tiêu chí. */
  dark: { strokeClass: string; fillClass: string; swatchClass: string; dash?: string }
}

function criterionLabel(key: ScoreKey): string {
  return SCORE_CRITERIA.find((criterion) => criterion.key === key)?.shortLabel ?? key
}

/**
 * Bốn đường của biểu đồ xu hướng. Màu lấy từ token có sẵn chứ không thêm màu
 * mới; điểm tổng dùng xanh đêm của thương hiệu và nét đậm để nổi nhất. "Nội dung" dùng
 * màu xám chứ không dùng info: info cùng tông xanh với brand nên hai đường gần
 * như không phân biệt được.
 */
export const SCORE_SERIES: readonly ScoreSeriesMeta[] = [
  {
    key: 'overallScore',
    label: 'Điểm tổng',
    strokeClass: 'stroke-brand-950',
    fillClass: 'fill-brand-950',
    swatchClass: 'bg-brand-950',
    dark: { strokeClass: 'stroke-white', fillClass: 'fill-white', swatchClass: 'bg-white' },
  },
  {
    key: 'contentScore',
    label: criterionLabel('contentScore'),
    strokeClass: 'stroke-content-muted',
    fillClass: 'fill-content-muted',
    swatchClass: 'bg-content-muted',
    dark: {
      strokeClass: 'stroke-white/55',
      fillClass: 'fill-white/55',
      swatchClass: 'bg-white/55',
    },
  },
  {
    key: 'relevanceScore',
    label: criterionLabel('relevanceScore'),
    strokeClass: 'stroke-success-600',
    fillClass: 'fill-success-600',
    swatchClass: 'bg-success-600',
    dark: {
      strokeClass: 'stroke-white/55',
      fillClass: 'fill-white/55',
      swatchClass: 'bg-white/55',
      dash: '6 4',
    },
  },
  {
    key: 'confidenceScore',
    label: criterionLabel('confidenceScore'),
    strokeClass: 'stroke-warning-600',
    fillClass: 'fill-warning-600',
    swatchClass: 'bg-warning-600',
    dark: {
      strokeClass: 'stroke-white/55',
      fillClass: 'fill-white/55',
      swatchClass: 'bg-white/55',
      dash: '2 4',
    },
  },
]

/**
 * "20/10" cho nhãn trục, theo giờ máy người dùng. Ghép tay chứ không dùng
 * Intl: mẫu ngày-tháng của locale vi khác nhau giữa các bản ICU (có bản ra
 * "20-10"). Chuỗi ISO hỏng thì để trống chứ không vỡ biểu đồ.
 */
export function formatShortDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${day}/${month}`
}

/** Kẹp điểm vào thang để một giá trị lạ không vẽ ra ngoài khung. */
export function clampScore(score: number, maxScore: number): number {
  return Math.min(maxScore, Math.max(0, score))
}
