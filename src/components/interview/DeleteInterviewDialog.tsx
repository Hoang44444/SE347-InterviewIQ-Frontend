import { useRef, useState } from 'react'

import { DeleteConfirmDialog } from '@/components/ui'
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
  const [error, setError] = useState('')
  /** Khoá bằng ref để hai lần bấm trong cùng một render chỉ gửi một request. */
  const pendingRef = useRef(false)

  function close() {
    setError('')
    onClose()
  }

  /** Trả true khi đã xoá, để hộp diễn cảnh thùng rác rồi mới báo và đóng. */
  async function confirm() {
    if (!target || pendingRef.current) return false
    pendingRef.current = true
    setError('')
    try {
      await interviewHistoryService.remove(target.id)
      return true
    } catch (cause) {
      const { status } = cause as ApiError
      // 401 do apiClient xử lý bằng cách chuyển tới trang đăng nhập.
      if (status === 401) return false
      if (status === 404 || status === 409) {
        // Trạng thái trên máy chủ đã khác danh sách: thử lại cũng vô ích.
        toast.error(
          status === 404
            ? 'Buổi này không còn tồn tại.'
            : 'Buổi này đang diễn ra hoặc đang được chấm nên chưa xoá được.',
        )
        close()
        onSettled(status === 404)
        return false
      }
      setError(getErrorMessage(cause, 'Không xoá được buổi phỏng vấn. Hãy thử lại.'))
      return false
    } finally {
      pendingRef.current = false
    }
  }

  function finish() {
    if (target) toast.success('Đã xoá buổi phỏng vấn', target.title)
    close()
    onSettled(true)
  }

  return (
    <DeleteConfirmDialog
      open={target !== null}
      title="Xoá buổi phỏng vấn?"
      description={
        <>
          <p>
            <strong>{target?.title}</strong>
          </p>
          <p>
            Bạn sẽ không xem lại được câu trả lời và kết quả của buổi này, cũng không khôi phục
            được.
          </p>
        </>
      }
      confirmLabel="Xoá buổi"
      error={error}
      onConfirm={confirm}
      onDeleted={finish}
      onClose={close}
    />
  )
}
