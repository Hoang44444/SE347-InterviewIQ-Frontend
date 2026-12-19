import type { ApiError } from '@/types/api'

/** Thông báo lỗi chung cho các trang quản trị (đều chỉ có GET). */
export function describeAdminError(error: ApiError): string {
  switch (error.status) {
    case 0:
      return 'Không nhận được phản hồi từ máy chủ. Hãy kiểm tra mạng rồi thử lại.'
    case 400:
      return 'Bộ lọc không hợp lệ. Hãy bỏ lọc rồi thử lại.'
    case 403:
      return 'Tài khoản này không có quyền quản trị.'
    case 500:
      return 'Máy chủ đang gặp sự cố. Hãy thử lại sau ít phút.'
    default:
      return 'Không tải được dữ liệu. Hãy thử lại.'
  }
}
