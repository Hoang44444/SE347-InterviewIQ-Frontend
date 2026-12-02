import { AiMascot, type AiMascotMood } from '@/components/brand/AiMascot'
import { Badge } from '@/components/ui'
import { DIFFICULTY_LABEL, DIFFICULTY_TONE, DOMAIN_LABEL, DOMAIN_TONE } from '@/constants/interview'
import type { Question } from '@/types/interview'
import { cn } from '@/utils/cn'
import { formatDuration } from '@/utils/format'

/* Từ ngưỡng này thanh thời gian chuyển màu nhắc sắp hết thời gian gợi ý. */
const WARNING_RATIO = 0.75

export interface QuestionPanelProps {
  question: Question
  index: number
  total: number
  /** Số giây đã trôi qua kể từ khi mở câu này. */
  questionSeconds: number
  isAnswered: boolean
  mood: AiMascotMood
  /** Lời nhân vật AI nói, đổi theo trạng thái ghi/nộp. */
  caption: string
  className?: string
}

/**
 * Thẻ câu hỏi chiếm trọn bề ngang phía trên khu ghi hình: câu hỏi là thứ cần đọc đầu tiên.
 * Nhân vật AI đứng bên trái và nói một dòng hướng dẫn; câu có thời gian gợi ý thì thêm
 * mốc so sánh và thanh tiến độ ở cuối thẻ.
 */
export function QuestionPanel({
  question,
  index,
  total,
  questionSeconds,
  isAnswered,
  mood,
  caption,
  className,
}: QuestionPanelProps) {
  const suggestedSeconds = question.suggestedSeconds ?? 0
  const hasSuggestion = suggestedSeconds > 0
  const ratio = hasSuggestion ? questionSeconds / suggestedSeconds : 0
  const isOver = ratio >= 1
  const isNear = !isOver && ratio >= WARNING_RATIO

  return (
    <section
      aria-label="Câu hỏi hiện tại"
      className={cn(
        'flex flex-col gap-4 rounded-panel border border-border bg-surface p-(--space-md) text-content shadow-card sm:flex-row sm:gap-6 sm:p-(--space-lg)',
        className,
      )}
    >
      {/* Điện thoại bỏ nhân vật để thẻ dính chiếm ít chỗ nhất có thể. */}
      <div className="hidden items-center gap-4 sm:flex sm:w-40 sm:shrink-0 sm:flex-col sm:items-start sm:gap-3">
        <AiMascot mood={mood} className="w-16 shrink-0 sm:w-24" />
        <p aria-hidden className="text-sm text-content-muted">
          {caption}
        </p>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-4 sm:border-l sm:border-border sm:pl-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-brand-700">
            Câu {index + 1}/{total}
          </span>
          <Badge tone={DOMAIN_TONE[question.domain]}>{DOMAIN_LABEL[question.domain]}</Badge>
          <Badge tone={DIFFICULTY_TONE[question.difficulty]}>
            {DIFFICULTY_LABEL[question.difficulty]}
          </Badge>
          {isAnswered && <Badge tone="success">Đã lưu</Badge>}
        </div>

        {/* key để câu mới hiện lên lại mỗi lần chuyển câu. */}
        <h2
          key={question.id}
          className="animate-rise-in text-xl font-semibold text-balance text-content sm:text-2xl"
        >
          {question.content}
        </h2>

        <div>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className={isOver || isNear ? 'text-warning-700' : 'text-content-muted'}>
              {!hasSuggestion
                ? 'Thời gian trả lời'
                : isOver
                  ? 'Đã quá thời gian gợi ý'
                  : isNear
                    ? 'Sắp hết thời gian gợi ý'
                    : 'Thời gian gợi ý'}
            </span>
            <span
              className={cn(
                'font-semibold tabular-nums',
                isOver ? 'text-warning-700' : 'text-content',
              )}
            >
              {formatDuration(questionSeconds)}
              {hasSuggestion && ` / ${formatDuration(suggestedSeconds)}`}
            </span>
          </div>
          {hasSuggestion && (
            <div aria-hidden className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-sunken">
              {/*
               * Co giãn bằng scaleX (chỉ chạy trên compositor) thay vì width. Đồng hồ nhảy
               * mỗi giây nên chuyển động tuyến tính 1s cho thanh trôi liền, không giật từng nấc.
               * key theo câu hỏi để sang câu mới thanh về 0 ngay, không chạy lùi.
               */}
              <div
                key={question.id}
                className={cn(
                  'h-full origin-left transition-[scale,background-color] duration-1000 ease-linear',
                  isOver || isNear ? 'bg-warning-600' : 'bg-brand-600',
                )}
                style={{ scale: `${Math.min(ratio, 1)} 1` }}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
