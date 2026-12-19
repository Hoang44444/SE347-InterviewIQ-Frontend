import { useCallback, useEffect, useRef, useState } from 'react'

import { adminService, EMPTY_LLM_LOG_FILTER } from '@/services/adminService'
import type { LlmUsageLogFilter, LlmUsageLogPage, LlmUsageSummary } from '@/types/admin'
import type { ApiError } from '@/types/api'
import { describeAdminError } from '@/utils/adminErrors'

export const LLM_USAGE_RANGES = [7, 30, 90] as const
export type LlmUsageRange = (typeof LLM_USAGE_RANGES)[number]

/** Tổng hợp chi phí theo khoảng ngày; tách khỏi bảng lượt gọi để đổi lọc không tải lại số tổng. */
export function useLlmUsageSummary(initialDays: LlmUsageRange = 30, userId = '') {
  const [days, setDaysState] = useState<number>(initialDays)
  const [summary, setSummary] = useState<LlmUsageSummary | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)
  const requestRef = useRef(0)

  useEffect(() => {
    const request = ++requestRef.current
    adminService
      .getLlmUsageSummary(days, userId)
      .then((result) => {
        if (request !== requestRef.current) return
        setSummary(result)
        setError('')
      })
      .catch((cause: ApiError) => {
        if (request === requestRef.current) setError(describeAdminError(cause))
      })
      .finally(() => {
        if (request === requestRef.current) setIsLoading(false)
      })
    return () => {
      requestRef.current += 1
    }
  }, [days, userId, reloadToken])

  const setDays = useCallback((next: number) => {
    setIsLoading(true)
    setError('')
    setDaysState(next)
  }, [])

  const reload = useCallback(() => {
    setIsLoading(true)
    setError('')
    setReloadToken((token) => token + 1)
  }, [])

  return { days, setDays, summary, isLoading, error, reload }
}

/** Các lượt gọi gần đây, có phân trang và lọc theo purpose / thành công. */
export function useLlmUsageLogs() {
  const [pageNumber, setPageNumber] = useState(1)
  const [filter, setFilter] = useState<LlmUsageLogFilter>(EMPTY_LLM_LOG_FILTER)
  const [page, setPage] = useState<LlmUsageLogPage | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)
  const requestRef = useRef(0)

  useEffect(() => {
    const request = ++requestRef.current
    adminService
      .listLlmUsageLogs(pageNumber, filter)
      .then((result) => {
        if (request !== requestRef.current) return
        setPage(result)
        setError('')
      })
      .catch((cause: ApiError) => {
        if (request === requestRef.current) setError(describeAdminError(cause))
      })
      .finally(() => {
        if (request === requestRef.current) setIsLoading(false)
      })
    return () => {
      requestRef.current += 1
    }
  }, [pageNumber, filter, reloadToken])

  const applyFilter = useCallback((next: LlmUsageLogFilter) => {
    setIsLoading(true)
    setError('')
    setFilter(next)
    setPageNumber(1)
  }, [])

  const changePage = useCallback((next: number) => {
    setIsLoading(true)
    setError('')
    setPageNumber(Math.max(1, next))
  }, [])

  const reload = useCallback(() => {
    setIsLoading(true)
    setError('')
    setReloadToken((token) => token + 1)
  }, [])

  return {
    page,
    items: page?.items ?? [],
    filter,
    isLoading,
    error,
    applyFilter,
    changePage,
    reload,
  }
}
