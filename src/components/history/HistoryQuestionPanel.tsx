import { useRef, useState, type KeyboardEvent } from 'react'

import { Badge, Button, Spinner, Stack } from '@/components/ui'
import { EmotionBar, EmotionBreakdown, getEmotionSegments } from '@/components/scoring'
import { DIFFICULTY_LABEL, DIFFICULTY_TONE, DOMAIN_LABEL, DOMAIN_TONE } from '@/constants/interview'
import type { InterviewHistoryAnswer, InterviewHistoryQuestion } from '@/types/history'
import type { InterviewSessionStatus } from '@/types/interview'
import type { QuestionEmotion } from '@/types/scoring'
import { cn } from '@/utils/cn'
import { formatDurationLabel } from '@/utils/format'

/** Trạng thái nào thì chưa thể có câu trả lời nào cả. */
const UNANSWERED_STATUSES: readonly InterviewSessionStatus[] = ['CREATED', 'IN_PROGRESS']

/** Trạng thái đang chờ hệ thống chấm: có bản ghi nhưng chưa có điểm. */
const SCORING_STATUSES: readonly InterviewSessionStatus[] = ['SUBMITTED', 'SCORING']

export interface HistoryQuestionPanelProps {
  status: InterviewSessionStatus
  questions: InterviewHistoryQuestion[]
  isLoading: boolean
  loadError: string
  /** Nguồn dữ liệu hiện tại không kèm video và transcript. */
  isAnswerless: boolean
  onRetry: () => void
  /** Cảm xúc từng câu từ kết quả chấm. Rỗng khi chưa chấm xong hoặc buổi không có dữ liệu. */
  emotions?: readonly QuestionEmotion[]
}

/** Khớp cảm xúc với câu hỏi theo id; thiếu id thì rơi về thứ tự câu. */
function findEmotion(
  question: InterviewHistoryQuestion,
  emotions: readonly QuestionEmotion[],
): QuestionEmotion | null {
  return (
    emotions.find((item) => item.questionPublicId === question.id) ??
    emotions.find((item) => item.orderIndex === question.orderIndex) ??
    null
  )
}

/** Phím tắt đổi câu không được cướp phím của ô nhập hay trình phát video. */
function isTypingTarget(target: EventTarget): boolean {
  if (!(target instanceof HTMLElement)) return false
  return (
    ['VIDEO', 'INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable
  )
}

/**
 * Xem lại từng câu: danh sách câu bên trái, câu đang chọn bên phải với video, transcript và biểu
 * cảm của chính câu đó. Một câu một màn, không phải cuộn qua cả chồng câu hỏi. Đổi câu bằng bấm,
 * phím ↑/↓ khi đang ở danh sách, hoặc j/k; nội dung mới trượt vào theo hướng đi.
 */
export function HistoryQuestionPanel({
  status,
  questions,
  isLoading,
  loadError,
  isAnswerless,
  onRetry,
  emotions = [],
}: HistoryQuestionPanelProps) {
  const isScoring = SCORING_STATUSES.includes(status)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [direction, setDirection] = useState<'next' | 'prev' | null>(null)
  const listRef = useRef<HTMLOListElement>(null)

  const foundIndex = questions.findIndex((question) => question.id === selectedId)
  const index = foundIndex < 0 ? 0 : foundIndex

  function select(nextIndex: number, focusItem = false) {
    const target = questions[nextIndex]
    if (!target || nextIndex === index) return
    setDirection(nextIndex > index ? 'next' : 'prev')
    setSelectedId(target.id)
    if (focusItem) listRef.current?.querySelectorAll('button')[nextIndex]?.focus()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || isTypingTarget(event.target)) return

    const inList = listRef.current?.contains(event.target as Node) ?? false
    const forward = event.key === 'j' || (inList && event.key === 'ArrowDown')
    const backward = event.key === 'k' || (inList && event.key === 'ArrowUp')
    if (!forward && !backward) return

    event.preventDefault()
    select(index + (forward ? 1 : -1), inList)
  }

  if (isLoading) {
    return (
      <div role="status" aria-label="Đang tải câu hỏi" className="flex justify-center py-8">
        <Spinner size="lg" />
      </div>
    )
  }

  if (loadError) {
    return (
      <Stack gap="sm">
        <p role="alert" className="rounded-card bg-warning-50 px-4 py-3 text-sm text-warning-700">
          Chưa tải được danh sách câu hỏi: {loadError}
        </p>
        <Button variant="secondary" className="self-start" onClick={onRetry}>
          Thử lại
        </Button>
      </Stack>
    )
  }

  if (questions.length === 0) {
    return (
      <p className="text-sm text-content-muted">
        {UNANSWERED_STATUSES.includes(status)
          ? 'Buổi này chưa có câu hỏi nào được sinh.'
          : 'Không đọc được danh sách câu hỏi của buổi này.'}
      </p>
    )
  }

  const question = questions[index]
  const emotion = findEmotion(question, emotions)

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {isScoring && (
        <p className="text-sm text-content-muted">
          Video và transcript đã lưu xem được ngay bây giờ; điểm và nhận xét sẽ hiện khi chấm xong.
        </p>
      )}

      {/* j/k ở đây là phím tắt của vùng này; mũi tên chỉ đổi câu khi focus đang ở danh sách. */}
      <div
        onKeyDown={handleKeyDown}
        className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8"
      >
        <ol
          ref={listRef}
          aria-label={`Danh sách ${questions.length} câu hỏi`}
          className="flex min-w-0 gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-x-visible lg:overflow-y-auto lg:pr-1 lg:pb-0"
        >
          {questions.map((item, itemIndex) => (
            <li key={item.id} className="shrink-0 lg:shrink">
              <QuestionRow
                question={item}
                number={itemIndex + 1}
                isSelected={itemIndex === index}
                emotion={findEmotion(item, emotions)}
                onSelect={() => select(itemIndex)}
              />
            </li>
          ))}
        </ol>

        <article
          key={question.id}
          aria-label={`Câu ${index + 1}`}
          className={cn(
            'min-h-0 min-w-0 lg:overflow-y-auto lg:pr-1',
            direction === 'next' && 'animate-swap-in-next',
            direction === 'prev' && 'animate-swap-in-prev',
          )}
        >
          <Stack gap="md">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-medium text-content-muted tabular-nums">
                Câu {index + 1}
                <span aria-hidden> / {questions.length}</span>
              </p>
              {question.domain && (
                <Badge tone={DOMAIN_TONE[question.domain]}>{DOMAIN_LABEL[question.domain]}</Badge>
              )}
              {question.difficulty && (
                <Badge tone={DIFFICULTY_TONE[question.difficulty]}>
                  {DIFFICULTY_LABEL[question.difficulty]}
                </Badge>
              )}
            </div>

            <h3 className="text-xl font-semibold tracking-tight text-balance whitespace-pre-line text-content wrap-anywhere">
              {question.content}
            </h3>

            {question.answer === null ? (
              <p className="text-sm text-content-muted">
                {UNANSWERED_STATUSES.includes(status)
                  ? 'Bạn chưa trả lời câu này.'
                  : isAnswerless
                    ? 'Chưa đọc được video và transcript của câu này.'
                    : 'Câu này không có bản ghi trả lời.'}
              </p>
            ) : (
              <AnswerBody
                answer={question.answer}
                number={index + 1}
                emotion={emotion?.emotionSummary ?? null}
                showEmotion={emotions.length > 0}
              />
            )}
          </Stack>
        </article>
      </div>
    </div>
  )
}

function QuestionRow({
  question,
  number,
  isSelected,
  emotion,
  onSelect,
}: {
  question: InterviewHistoryQuestion
  number: number
  isSelected: boolean
  emotion: QuestionEmotion | null
  onSelect: () => void
}) {
  const segments = getEmotionSegments(emotion?.emotionSummary ?? null)
  const { answer } = question

  return (
    <button
      type="button"
      aria-current={isSelected ? 'true' : undefined}
      onClick={onSelect}
      className={cn(
        'flex min-h-11 w-full flex-col gap-1.5 rounded-control px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600',
        isSelected
          ? 'bg-surface-sunken text-content'
          : 'text-content-muted hover:bg-surface-sunken/60 hover:text-content',
      )}
    >
      <span className="flex items-baseline justify-between gap-3">
        <span
          className={cn('text-sm whitespace-nowrap', isSelected ? 'font-semibold' : 'font-medium')}
        >
          Câu {number}
        </span>
        <span className="text-xs whitespace-nowrap text-content-subtle tabular-nums">
          {answer === null
            ? 'Chưa trả lời'
            : answer.durationSeconds !== null && formatDurationLabel(answer.durationSeconds)}
        </span>
      </span>
      {/* Xem trước câu hỏi chỉ có chỗ ở danh sách dọc; thanh ngang trên điện thoại chỉ còn số câu. */}
      <span className="hidden text-xs leading-snug line-clamp-2 wrap-anywhere lg:block">
        {question.content}
      </span>
      {segments.length > 0 && <EmotionBar segments={segments} className="hidden h-1 lg:flex" />}
    </button>
  )
}

function AnswerBody({
  answer,
  number,
  emotion,
  showEmotion,
}: {
  answer: InterviewHistoryAnswer
  number: number
  emotion: QuestionEmotion['emotionSummary']
  showEmotion: boolean
}) {
  // transcript null là response không kèm phần transcript, chuỗi rỗng là câu
  // trả lời không có lời: màn hình nói như nhau cho cả hai trường hợp.
  const transcript = answer.transcript ?? ''

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-4">
        {answer.videoUrl === null ? (
          <p className="text-sm text-content-muted">
            Video của câu này không còn khả dụng, chỉ còn lại transcript.
          </p>
        ) : (
          <video
            controls
            playsInline
            preload="metadata"
            src={answer.videoUrl}
            aria-label={`Video câu trả lời ${number}`}
            className="aspect-video w-full rounded-control bg-surface-sunken"
          />
        )}
        {showEmotion && <EmotionBreakdown summary={emotion} />}
      </div>

      <section aria-label="Transcript" className="flex min-w-0 flex-col gap-2">
        <h4 className="text-sm font-semibold text-content">Transcript</h4>
        {transcript.trim() === '' ? (
          <p className="text-sm text-content-subtle">Câu trả lời này không có transcript.</p>
        ) : (
          <p className="max-w-prose text-sm whitespace-pre-line text-content-muted wrap-anywhere">
            {transcript}
          </p>
        )}
      </section>
    </div>
  )
}
