import { DIFFICULTY_LABEL } from '@/constants/interview'
import type { QuestionDifficulty } from '@/types/interview'
import { cn } from '@/utils/cn'

const DIFFICULTY_LEVEL: Record<QuestionDifficulty, number> = {
  EASY: 1,
  MEDIUM: 2,
  HARD: 3,
}

export interface DifficultyMarkProps {
  difficulty: QuestionDifficulty
  /** `paper` cho nền sáng, `ink` khi đặt trên khối xanh đêm. */
  tone?: 'paper' | 'ink'
  /** Ẩn chữ khi chữ đã nằm ngay bên cạnh. */
  showLabel?: boolean
  className?: string
}

/**
 * Ba vạch dựng dần theo độ khó (một, hai, ba vạch đặc). Chữ luôn đi kèm nên vạch chỉ là
 * điểm tựa cho mắt quét, ẩn với trình đọc màn hình.
 */
export function DifficultyMark({
  difficulty,
  tone = 'paper',
  showLabel = true,
  className,
}: DifficultyMarkProps) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <span aria-hidden className="flex items-end gap-0.5">
        {[1, 2, 3].map((step) => (
          <span
            key={step}
            className={cn(
              'w-1 rounded-full',
              step === 1 ? 'h-2' : step === 2 ? 'h-3' : 'h-4',
              step <= DIFFICULTY_LEVEL[difficulty]
                ? tone === 'ink'
                  ? 'bg-white'
                  : 'bg-brand-600'
                : tone === 'ink'
                  ? 'bg-white/25'
                  : 'bg-border-strong',
            )}
          />
        ))}
      </span>
      {showLabel && DIFFICULTY_LABEL[difficulty]}
    </span>
  )
}
