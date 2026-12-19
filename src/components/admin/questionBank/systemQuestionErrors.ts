import type { ApiError } from '@/types/api'

export interface SystemQuestionError {
  /** Thông báo chung của cả thao tác. */
  message: string
  /** Lỗi theo field (400 validation) lấy từ backend. */
  fieldErrors: Record<string, string[]>
  /** Câu không còn trên máy chủ nên danh sách đang hiện đã cũ. */
  isStale: boolean
}

export type SystemQuestionAction = 'create' | 'update' | 'delete' | 'list'

const NETWORK = 'Không nhận được phản hồi từ máy chủ. Hãy kiểm tra mạng rồi thử lại.'
const SERVER = 'Máy chủ đang gặp sự cố. Hãy thử lại sau ít phút.'

/** Mỗi thao tác có cách giải thích riêng cho 400/404/409; không dùng message tiếng Anh của backend. */
export function describeSystemQuestionError(
  error: ApiError,
  action: SystemQuestionAction,
): SystemQuestionError {
  const fieldErrors = error.errors ?? {}
  const make = (message: string, isStale = false): SystemQuestionError => ({
    message,
    fieldErrors,
    isStale,
  })
  switch (error.status) {
    case 0:
      return make(NETWORK)
    case 400:
      return make(
        Object.keys(fieldErrors).length > 0
          ? 'Dữ liệu chưa hợp lệ. Hãy sửa các mục báo lỗi bên dưới.'
          : action === 'list'
            ? 'Bộ lọc không hợp lệ. Hãy bỏ lọc rồi thử lại.'
            : 'Dữ liệu chưa hợp lệ. Hãy kiểm tra lại và đổi ít nhất một mục.',
      )
    case 404:
      return make('Câu hỏi này không còn trong ngân hàng chung. Danh sách sẽ được tải lại.', true)
    case 409:
      return make('Câu hỏi này đã có trong ngân hàng chung.')
    case 500:
      return make(SERVER)
    default:
      return make(
        action === 'create'
          ? 'Không thêm được câu hỏi. Hãy thử lại.'
          : action === 'update'
            ? 'Không lưu được thay đổi. Hãy thử lại.'
            : action === 'delete'
              ? 'Không xoá được câu hỏi. Hãy thử lại.'
              : 'Không tải được ngân hàng chung. Hãy thử lại.',
      )
  }
}
