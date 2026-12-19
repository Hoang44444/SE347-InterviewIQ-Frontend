import { useQuestionBank, type UseQuestionBankOptions } from './useQuestionBank'

import { systemQuestionBankService } from '@/services/systemQuestionBankService'

/**
 * Ngân hàng chung (chỉ đọc) cho hộp chọn câu: cùng trạng thái lọc, tìm, phân trang
 * với `useQuestionBank`, chỉ khác nguồn dữ liệu. `remove` của hook gốc không dùng ở đây.
 */
export function useSystemQuestionBank(options: Omit<UseQuestionBankOptions, 'fetchPage'> = {}) {
  return useQuestionBank({ ...options, fetchPage: systemQuestionBankService.list })
}
