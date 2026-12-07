import { useRef, useState } from 'react'

import { Button, Modal } from '@/components/ui'
import { useToast } from '@/hooks/useToast'
import { interviewHistoryService } from '@/services/interviewHistoryService'
import type { ApiError } from '@/types/api'
import { getErrorMessage } from '@/utils/apiError'

export interface DeleteInterviewTarget {
  id: string
  title: string
}

export interface DeleteInterviewDialogProps {
  /** null thì hộp đóng. */
  target: DeleteInterviewTarget | null
  onClose: () => void
  /**
   * Danh sách đang hiện đã cũ, cần tải lại. `isGone` là true khi buổi không còn
   * nữa (vừa xoá, hoặc đã bị xoá từ trước).
   */
  onSettled: (isGone: boolean) => void
}

/** Hộp xác nhận xoá buổi phỏng vấn, dùng chung cho lịch sử và danh sách phòng. */
export function DeleteInterviewDialog({ target, onClose, onSettled }: DeleteInterviewDialogProps) {
  const toast = useToast()
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState('')
  /** Khoá bằng ref để hai lần bấm trong cùng một render chỉ gửi một request. */
  const pendingRef = useRef(false)

  function close() {
    setError('')
    onClose()
  }

  async function confirm() {
    if (!target || pendingRef.current) return
    pendingRef.current = true
    setIsDeleting(true)
    setError('')
    try {
      await interviewHistoryService.remove(target.id)
      toast.success('Đã xoá buổi phỏng vấn', target.title)
      close()
      onSettled(true)
    } catch (cause) {
      const { status } = cause as ApiError
      // 401 do apiClient xử lý bằng cách chuyển tới trang đăng nhập.
      if (status === 401) return
      if (status === 404 || status === 409) {
        // Trạng thái trên máy chủ đã khác danh sách: thử lại cũng vô ích.
        toast.error(
          status === 404
            ? 'Buổi này không còn tồn tại.'
            : 'Buổi này đang diễn ra hoặc đang được chấm nên chưa xoá được.',
        )
        close()
        onSettled(status === 404)
        return
      }
      setError(getErrorMessage(cause, 'Không xoá được buổi phỏng vấn. Hãy thử lại.'))
    } finally {
      pendingRef.current = false
      setIsDeleting(false)
    }
  }

  return (
    <Modal
      open={target !== null}
      onClose={close}
      title="Xoá buổi phỏng vấn?"
      size="sm"
      dismissible={!isDeleting}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={isDeleting}>
            Huỷ
          </Button>
          <Button variant="danger" onClick={() => void confirm()} isLoading={isDeleting}>
            Xoá buổi
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-3 text-sm text-content-muted">
        <p className="wrap-anywhere font-medium text-content">{target?.title}</p>
        <p>
          Bạn sẽ không xem lại được câu trả lời và kết quả của buổi này, cũng không khôi phục được.
        </p>
        {error && (
          <p role="alert" className="rounded-control bg-danger-50 px-3 py-2 text-danger-700">
            {error}
          </p>
        )}
      </div>
    </Modal>
  )
}
