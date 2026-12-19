import { apiClient } from './apiClient'

import type {
  AdminUserFilter,
  AdminUserPage,
  LlmUsageLogFilter,
  LlmUsageLogPage,
  LlmUsageSummary,
} from '@/types/admin'
import type { ApiSuccessResponse } from '@/types/api'

export const EMPTY_LLM_LOG_FILTER: LlmUsageLogFilter = { purpose: '', success: '', userId: '' }
export const EMPTY_ADMIN_USER_FILTER: AdminUserFilter = { search: '', role: '' }

export const ADMIN_PAGE_SIZE = 20

export function hasActiveLlmLogFilter(filter: LlmUsageLogFilter): boolean {
  return filter.purpose.trim() !== '' || filter.success !== '' || filter.userId !== ''
}

export function hasActiveAdminUserFilter(filter: AdminUserFilter): boolean {
  return filter.search.trim() !== '' || filter.role !== ''
}

export const adminService = {
  async getLlmUsageSummary(days = 30, userPublicId = ''): Promise<LlmUsageSummary> {
    const params: Record<string, unknown> = { days }
    if (userPublicId !== '') params.userPublicId = userPublicId
    const { data } = await apiClient.get<ApiSuccessResponse<LlmUsageSummary>>(
      '/admin/llm-usage/summary',
      { params },
    )
    return data.data
  },

  async listLlmUsageLogs(
    pageNumber = 1,
    filter: LlmUsageLogFilter = EMPTY_LLM_LOG_FILTER,
    pageSize = ADMIN_PAGE_SIZE,
  ): Promise<LlmUsageLogPage> {
    const params: Record<string, unknown> = { pageNumber, pageSize }
    const purpose = filter.purpose.trim()
    if (purpose !== '') params.purpose = purpose
    if (filter.success !== '') params.success = filter.success === 'true'
    if (filter.userId !== '') params.userPublicId = filter.userId
    const { data } = await apiClient.get<ApiSuccessResponse<LlmUsageLogPage>>(
      '/admin/llm-usage/logs',
      { params },
    )
    return data.data
  },

  async listUsers(
    pageNumber = 1,
    filter: AdminUserFilter = EMPTY_ADMIN_USER_FILTER,
    pageSize = ADMIN_PAGE_SIZE,
  ): Promise<AdminUserPage> {
    const params: Record<string, unknown> = { pageNumber, pageSize }
    const search = filter.search.trim()
    if (search !== '') params.search = search
    if (filter.role !== '') params.role = filter.role
    const { data } = await apiClient.get<ApiSuccessResponse<AdminUserPage>>('/admin/users', {
      params,
    })
    return data.data
  },
}
