import { getEmotionSegments, type EmotionSegment } from './emotionSegments'

import { EMOTION_META } from '@/constants/scoring'
import type { EmotionSummary } from '@/types/scoring'
import { cn } from '@/utils/cn'

export interface EmotionBarProps {
  segments: readonly EmotionSegment[]
  /** Thanh dài ra từ trái khi hiện. Tắt cho thanh nhỏ trong danh sách. */
  grow?: boolean
  className?: string
}

/** Thanh xếp chồng các cảm xúc. Chỉ để nhìn: chữ đi kèm nằm ở `EmotionBreakdown`. */
export function EmotionBar({ segments, grow = false, className }: EmotionBarProps) {
  return (
    <div
      aria-hidden
      className={cn(
        'flex h-2 w-full overflow-hidden rounded-full bg-surface-sunken',
        grow && 'origin-left animate-bar-grow',
        className,
      )}
    >
      {segments.map(({ emotion, widthPercent }) => (
        <div
          key={emotion}
          className={cn('h-full', EMOTION_META[emotion].barClass)}
          style={{ width: `${widthPercent}%` }}
        />
      ))}
    </div>
  )
}

export interface EmotionBreakdownProps {
  summary: EmotionSummary | null
}

/**
 * Cảm xúc của một câu trả lời: thanh, rồi từng cảm xúc kèm phần trăm bằng chữ (không dựa vào màu).
 * Không có dữ liệu thì nói rõ, không để ô trống.
 */
export function EmotionBreakdown({ summary }: EmotionBreakdownProps) {
  const segments = getEmotionSegments(summary)

  return (
    <section aria-label="Biểu cảm khi trả lời" className="flex flex-col gap-3">
      <h4 className="text-sm font-semibold text-content">Biểu cảm khi trả lời</h4>

      {segments.length === 0 ? (
        <p className="text-sm text-content-subtle">Câu này không có dữ liệu biểu cảm.</p>
      ) : (
        <>
          <EmotionBar segments={segments} grow />
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-content-muted">
            {segments.map(({ emotion, label, percent }) => (
              <li key={emotion} className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden
                  className={cn('inline-block size-2 rounded-full', EMOTION_META[emotion].barClass)}
                />
                {label} {percent}%
              </li>
            ))}
          </ul>
          <p className="text-xs text-content-subtle">
            Biểu cảm chỉ là tín hiệu tham khảo, không dùng để kết luận năng lực.
          </p>
        </>
      )}
    </section>
  )
}
