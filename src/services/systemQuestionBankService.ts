import { apiClient } from './apiClient'
import { EMPTY_BANK_FILTER } from './questionBankService'

import { BANK_PAGE_SIZE } from '@/constants/questionBank'
import type { ApiSuccessResponse } from '@/types/api'
import type { BankFilter, BankQuery } from '@/types/questionBank'
import type {
  AdminSystemQuestion,
  AdminSystemQuestionPage,
  SystemQuestion,
  SystemQuestionPage,
  SystemQuestionPatch,
  SystemQuestionPayload,
} from '@/types/systemQuestionBank'

/** Chỉ đặt key khi có giá trị (backend từ chối chuỗi rỗng); `search` được cắt khoảng trắng. */
export function toSystemBankQuery(
  pageNumber: number,
  filter: BankFilter,
  pageSize: number,
): BankQuery {
  const query: BankQuery = { pageNumber, pageSize }
  if (filter.domain !== '') query.domain = filter.domain
  if (filter.difficulty !== '') query.difficulty = filter.difficulty
  const search = filter.search.trim()
  if (search !== '') query.search = search
  return query
}

const ADMIN_PATH = '/admin/system-questions'

export const systemQuestionBankService = {
  /** Ngân hàng chung cho mọi người dùng chọn câu (không có thông tin admin). */
  async list(
    pageNumber = 1,
    filter: BankFilter = EMPTY_BANK_FILTER,
    pageSize = BANK_PAGE_SIZE,
  ): Promise<SystemQuestionPage> {
    const { data } = await apiClient.get<ApiSuccessResponse<SystemQuestionPage>>(
      '/question-bank/system',
      { params: toSystemBankQuery(pageNumber, filter, pageSize) },
    )
    return data.data
  },

  /** Bảng quản trị, có thêm email người tạo. */
  async adminList(
    pageNumber = 1,
    filter: BankFilter = EMPTY_BANK_FILTER,
    pageSize = BANK_PAGE_SIZE,
  ): Promise<AdminSystemQuestionPage> {
    const { data } = await apiClient.get<ApiSuccessResponse<AdminSystemQuestionPage>>(ADMIN_PATH, {
      params: toSystemBankQuery(pageNumber, filter, pageSize),
    })
    return data.data
  },

  async create(payload: SystemQuestionPayload): Promise<AdminSystemQuestion> {
    const { data } = await apiClient.post<ApiSuccessResponse<AdminSystemQuestion>>(
      ADMIN_PATH,
      payload,
    )
    return data.data
  },

  /** Chỉ gửi các field thay đổi. */
  async update(id: string, patch: SystemQuestionPatch): Promise<SystemQuestion> {
    const { data } = await apiClient.patch<ApiSuccessResponse<SystemQuestion>>(
      `${ADMIN_PATH}/${encodeURIComponent(id)}`,
      patch,
    )
    return data.data
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${ADMIN_PATH}/${encodeURIComponent(id)}`)
  },
}
