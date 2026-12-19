import { useCallback, useEffect, useRef, useState } from 'react'

import { adminService, EMPTY_ADMIN_USER_FILTER } from '@/services/adminService'
import type { AdminUserFilter, AdminUserPage } from '@/types/admin'
import type { ApiError } from '@/types/api'
import { describeAdminError } from '@/utils/adminErrors'

export const ADMIN_SEARCH_DEBOUNCE_MS = 350

/** Danh sách người dùng cho admin: trang, lọc theo role, ô tìm có debounce, chống chồng response. */
export function useAdminUsers() {
  const [pageNumber, setPageNumber] = useState(1)
  const [filter, setFilter] = useState<AdminUserFilter>(EMPTY_ADMIN_USER_FILTER)
  const [searchText, setSearchTextState] = useState('')
  const [page, setPage] = useState<AdminUserPage | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)

  const requestRef = useRef(0)
  const filterRef = useRef(filter)
  const timerRef = useRef<number | undefined>(undefined)

  useEffect(() => {
    filterRef.current = filter
  })

  useEffect(() => {
    return () => window.clearTimeout(timerRef.current)
  }, [])

  useEffect(() => {
    const request = ++requestRef.current
    adminService
      .listUsers(pageNumber, filter)
      .then((result) => {
        if (request !== requestRef.current) return
        setPage(result)
        setLoadError('')
      })
      .catch((cause: ApiError) => {
        if (request === requestRef.current) setLoadError(describeAdminError(cause))
      })
      .finally(() => {
        if (request === requestRef.current) setIsLoading(false)
      })
    return () => {
      requestRef.current += 1
    }
  }, [pageNumber, filter, reloadToken])

  const applyFilter = useCallback((next: AdminUserFilter) => {
    setIsLoading(true)
    setLoadError('')
    setFilter(next)
    setPageNumber(1)
  }, [])

  const setRole = useCallback(
    (role: AdminUserFilter['role']) => applyFilter({ ...filterRef.current, role }),
    [applyFilter],
  )

  const setSearchText = useCallback(
    (text: string) => {
      setSearchTextState(text)
      window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => {
        if (text.trim() === filterRef.current.search.trim()) return
        applyFilter({ ...filterRef.current, search: text })
      }, ADMIN_SEARCH_DEBOUNCE_MS)
    },
    [applyFilter],
  )

  const clearFilter = useCallback(() => {
    window.clearTimeout(timerRef.current)
    setSearchTextState('')
    applyFilter(EMPTY_ADMIN_USER_FILTER)
  }, [applyFilter])

  const changePage = useCallback((next: number) => {
    setIsLoading(true)
    setLoadError('')
    setPageNumber(Math.max(1, next))
  }, [])

  const reload = useCallback(() => {
    setIsLoading(true)
    setLoadError('')
    setReloadToken((token) => token + 1)
  }, [])

  return {
    page,
    items: page?.items ?? [],
    filter,
    searchText,
    isLoading,
    loadError,
    setRole,
    setSearchText,
    clearFilter,
    changePage,
    reload,
  }
}
