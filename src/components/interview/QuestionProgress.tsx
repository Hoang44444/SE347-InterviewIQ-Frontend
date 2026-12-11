import type { AnswerUpload, Question } from '@/types/interview'
import { cn } from '@/utils/cn'

export interface QuestionProgressProps {
  questions: Question[]
  currentIndex: number
  /** Id các câu đã lưu được câu trả lời lên máy chủ. */
  answeredIds: ReadonlySet<string>
  /** Câu đang nộp nền hoặc nộp lỗi. */
  uploads?: Record<string, AnswerUpload>
  className?: string
}

/** Tiến độ dạng chấm ở đầu phòng phỏng vấn: đã xong, đang tải, lỗi, đang trả lời, chưa tới. */
export function QuestionProgress({
  questions,
  currentIndex,
  answeredIds,
  uploads = {},
  className,
}: QuestionProgressProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <ol aria-label="Tiến độ câu hỏi" className="flex items-center gap-1.5">
        {questions.map((question, index) => {
          const isAnswered = answeredIds.has(question.id)
          const upload = uploads[question.id]
          const isCurrent = index === currentIndex && !isAnswered && !upload
          return (
            <li key={question.id} aria-current={isCurrent ? 'step' : undefined}>
              <span
                aria-hidden
                className={cn(
                  'block h-2 rounded-full transition-[width,background-color] duration-300 ease-out-soft',
                  isAnswered
                    ? 'w-2 bg-success-600'
                    : upload?.status === 'failed'
                      ? 'w-2 bg-danger-600'
                      : upload
                        ? 'w-2 animate-pulse bg-success-600'
                        : isCurrent
                          ? 'w-6 bg-brand-600'
                          : 'w-2 bg-border-strong',
                )}
              />
              <span className="sr-only">
                Câu {index + 1}:{' '}
                {isAnswered
                  ? 'đã trả lời'
                  : upload?.status === 'failed'
                    ? 'chưa lưu được'
                    : upload
                      ? 'đang tải lên'
                      : isCurrent
                        ? 'đang trả lời'
                        : 'chưa tới'}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
