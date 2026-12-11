import { useRef } from 'react'

import { Button } from '@/components/ui'
import type { AnswerUpload, Question } from '@/types/interview'

const PENDING_LABEL = {
  queued: 'đang chờ tải lên',
  uploading: 'đang tải video lên',
  saving: 'đang lưu câu trả lời',
} as const

export interface AnswerUploadListProps {
  questions: Question[]
  uploads: Record<string, AnswerUpload>
  currentId: string
  /** Hàng đợi đã dừng hẳn (404/409): không còn gì để thử lại. */
  blocked: boolean
  /** Đang ghi hoặc đang chốt bản ghi thì chưa được chuyển câu. */
  isOpenDisabled: boolean
  onRetry: (questionId: string) => void
  onOpen: (index: number) => void
}

/** Các câu đã bấm nộp nhưng chưa lưu xong, kèm lối thử lại khi lỗi. */
export function AnswerUploadList({
  questions,
  uploads,
  currentId,
  blocked,
  isOpenDisabled,
  onRetry,
  onOpen,
}: AnswerUploadListProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const hasUploads = questions.some((question) => uploads[question.id])

  function handleRetry(questionId: string) {
    // Nút vừa bấm biến mất ngay: giữ focus ở khung này để bàn phím không rơi về đầu trang.
    containerRef.current?.focus()
    onRetry(questionId)
  }

  // Khung luôn có mặt, kể cả khi danh sách đã trống, để focus còn chỗ đứng.
  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      className="rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
    >
      {hasUploads && (
        <ul
          aria-label="Câu trả lời đang tải lên"
          className="mt-3 flex flex-col gap-2 border-t border-border pt-3 text-sm"
        >
          {questions.map((question, index) => {
            const upload = uploads[question.id]
            if (!upload) return null
            const number = index + 1
            if (upload.status !== 'failed') {
              return (
                <li key={question.id} className="text-content-muted">
                  Câu {number}: {PENDING_LABEL[upload.status]}
                </li>
              )
            }
            return (
              <li key={question.id}>
                <p role="alert" className="text-danger-700">
                  {/* Hàng đợi dừng hẳn thì lý do đã hiện một lần ở ngay trên danh sách. */}
                  Câu {number} chưa lưu được{upload.error && !blocked ? `: ${upload.error}` : '.'}
                </p>
                {/* Câu đang mở thì nút nộp chính lo, để gửi đúng nội dung vừa sửa. */}
                {!blocked && question.id !== currentId && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Button variant="secondary" onClick={() => handleRetry(question.id)}>
                      Thử lại câu {number}
                    </Button>
                    <Button variant="ghost" disabled={isOpenDisabled} onClick={() => onOpen(index)}>
                      Mở câu {number}
                    </Button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
