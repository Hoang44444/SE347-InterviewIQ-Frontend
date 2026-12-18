import { CriteriaBars } from '@/components/scoring'
import { MAX_SCORE, scoreTone, type ScoreTone } from '@/constants/history'
import { useCountUp } from '@/hooks/useCountUp'
import type { SessionScore } from '@/types/scoring'
import { cn } from '@/utils/cn'
import { formatScore } from '@/utils/format'

const TEXT_CLASS: Record<ScoreTone, string> = {
  success: 'text-success-700',
  warning: 'text-warning-700',
  danger: 'text-danger-700',
}

export interface ResultSummaryProps {
  scores: SessionScore
}

/**
 * Dải tóm tắt luôn nằm trên cùng khi xem kết quả: điểm tổng và ba tiêu chí, đủ để nắm kết quả mà
 * không phải mở tab nào. Màu của số là màu trạng thái của dải điểm (tốt, trung bình, thấp), không
 * phải màu trang trí; số luôn kèm thang /10. Số đếm lên và các thanh dài ra đúng một lần.
 */
export function ResultSummary({ scores }: ResultSummaryProps) {
  const overall = scores.overallScore
  const tone = scoreTone(overall)
  const shown = useCountUp(overall) ?? overall

  return (
    <div className="grid gap-6 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center lg:gap-8">
      <div className="min-w-36">
        <p className="text-sm text-content-muted">Điểm tổng</p>
        {/* Số đang đếm không đọc ra từng nhịp: trình đọc màn hình chỉ nghe điểm cuối. */}
        <p aria-hidden className={cn('text-6xl font-bold tabular-nums', TEXT_CLASS[tone])}>
          {formatScore(shown)}
          <span className="ml-1 text-lg font-medium text-content-subtle">/{MAX_SCORE}</span>
        </p>
        <p className="sr-only">
          Điểm tổng {formatScore(overall)} trên {MAX_SCORE}
        </p>
      </div>

      <div className="lg:border-l lg:border-border lg:pl-8">
        <CriteriaBars scores={scores} />
      </div>
    </div>
  )
}
