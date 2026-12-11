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

const STEP_DOT = {
  saved: 'bg-success-600',
  // Vòng rỗng: vẫn phân biệt được với câu đã lưu khi người dùng tắt chuyển động.
  uploading: 'animate-pulse border-2 border-success-600',
  failed: 'bg-danger-600',
  current: 'bg-brand-600',
  todo: 'bg-border-strong',
} as const

const STEP_LABEL = {
  saved: 'đã trả lời',
  uploading: 'đang tải lên',
  failed: 'chưa lưu được',
  current: 'đang trả lời',
  todo: 'chưa tới',
} as const

/**
 * Tiến độ dạng chấm ở đầu phòng phỏng vấn. Màu là trạng thái (đã lưu, đang tải, lỗi,
 * đang trả lời, chưa tới); chấm dài là câu đang mở, kể cả khi đó là câu đã nộp.
 */
export function QuestionProgress({
  questions,
  currentIndex,
  answeredIds,
  uploads = {},
  className,
}: QuestionProgressProps) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <ol aria-label="Tiến độ câu hỏi" className="flex items-center gap-1.5">
        {questions.map((question, index) => {
          const upload = uploads[question.id]
          const isCurrent = index === currentIndex
          const state = answeredIds.has(question.id)
            ? 'saved'
            : upload?.status === 'failed'
              ? 'failed'
              : upload
                ? 'uploading'
                : isCurrent
                  ? 'current'
                  : 'todo'
          return (
            <li key={question.id} aria-current={isCurrent ? 'step' : undefined}>
              <span
                aria-hidden
                className={cn(
                  'block h-2 rounded-full transition-[width,background-color] duration-300 ease-out-soft',
                  isCurrent ? 'w-6' : 'w-2',
                  STEP_DOT[state],
                )}
              />
              <span className="sr-only">
                Câu {index + 1}: {STEP_LABEL[state]}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
