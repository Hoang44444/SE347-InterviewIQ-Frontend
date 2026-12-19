import type { InternalAxiosRequestConfig } from 'axios'
import { afterEach, expect, test } from 'vitest'

import { adminService } from './adminService'
import { apiClient } from './apiClient'

import { STORAGE_KEYS } from '@/constants'
import { storage } from '@/utils/storage'

const originalAdapter = apiClient.defaults.adapter
afterEach(() => {
  apiClient.defaults.adapter = originalAdapter
})

function recordRequests(data: unknown, status = 200) {
  const requests: InternalAxiosRequestConfig[] = []
  storage.set(STORAGE_KEYS.accessToken, 'admin-token')
  apiClient.defaults.adapter = async (config) => {
    requests.push(config)
    return { data: { success: true, data }, status, statusText: 'OK', headers: {}, config }
  }
  return requests
}

const emptyPage = {
  items: [],
  totalPages: 0,
  currentPage: 1,
  pageNumber: 1,
  pageSize: 20,
  hasPrevious: false,
  hasNext: false,
}

test('getLlmUsageSummary asks for 30 days by default, with the bearer token', async () => {
  const summary = { days: 30, totals: { calls: 0 } }
  const requests = recordRequests(summary)

  expect(await adminService.getLlmUsageSummary()).toEqual(summary)

  expect(requests[0].method).toBe('get')
  expect(requests[0].url).toBe('/admin/llm-usage/summary')
  expect(requests[0].params).toEqual({ days: 30 })
  expect(requests[0].headers.Authorization).toBe('Bearer admin-token')
})

test('getLlmUsageSummary forwards another range', async () => {
  const requests = recordRequests({})

  await adminService.getLlmUsageSummary(7)

  expect(requests[0].params).toEqual({ days: 7 })
})

test('getLlmUsageSummary limits the summary to one user only when given', async () => {
  const requests = recordRequests({})

  await adminService.getLlmUsageSummary(30, 'user-1')
  await adminService.getLlmUsageSummary(30, '')

  expect(requests[0].params).toEqual({ days: 30, userPublicId: 'user-1' })
  expect(requests[1].params).toEqual({ days: 30 })
})

test('listLlmUsageLogs sends only pagination when no filter is set', async () => {
  const requests = recordRequests(emptyPage)

  expect(await adminService.listLlmUsageLogs()).toEqual(emptyPage)

  expect(requests[0].method).toBe('get')
  expect(requests[0].url).toBe('/admin/llm-usage/logs')
  expect(requests[0].params).toEqual({ pageNumber: 1, pageSize: 20 })
})

test('listLlmUsageLogs sends purpose (trimmed) and success only when set', async () => {
  const requests = recordRequests(emptyPage)

  await adminService.listLlmUsageLogs(3, { purpose: '  scoring ', success: 'false', userId: '' })
  await adminService.listLlmUsageLogs(1, { purpose: '   ', success: '', userId: '' })

  expect(requests[0].params).toEqual({
    pageNumber: 3,
    pageSize: 20,
    purpose: 'scoring',
    success: false,
  })
  expect(requests[1].params).toEqual({ pageNumber: 1, pageSize: 20 })
})

test('listUsers sends only pagination when no filter is set', async () => {
  const requests = recordRequests(emptyPage)

  expect(await adminService.listUsers()).toEqual(emptyPage)

  expect(requests[0].method).toBe('get')
  expect(requests[0].url).toBe('/admin/users')
  expect(requests[0].params).toEqual({ pageNumber: 1, pageSize: 20 })
})

test('listUsers sends search (trimmed) and role only when set', async () => {
  const requests = recordRequests(emptyPage)

  await adminService.listUsers(2, { search: ' an@example.com ', role: 'ADMIN' })
  await adminService.listUsers(1, { search: '', role: '' })

  expect(requests[0].params).toEqual({
    pageNumber: 2,
    pageSize: 20,
    search: 'an@example.com',
    role: 'ADMIN',
  })
  expect(requests[1].params).toEqual({ pageNumber: 1, pageSize: 20 })
})

test('listLlmUsageLogs filters by user only when one is chosen', async () => {
  const requests = recordRequests(emptyPage)

  await adminService.listLlmUsageLogs(1, { purpose: '', success: '', userId: 'user-1' })

  expect(requests[0].params).toEqual({ pageNumber: 1, pageSize: 20, userPublicId: 'user-1' })
})
