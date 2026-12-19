import type { InternalAxiosRequestConfig } from 'axios'
import { afterEach, expect, test } from 'vitest'

import { apiClient } from './apiClient'
import { questionBankService } from './questionBankService'
import { systemQuestionBankService } from './systemQuestionBankService'

import { STORAGE_KEYS } from '@/constants'
import { BANK_PAGE_SIZE } from '@/constants/questionBank'
import { storage } from '@/utils/storage'

const originalAdapter = apiClient.defaults.adapter
afterEach(() => {
  apiClient.defaults.adapter = originalAdapter
})

function recordRequests(data: unknown, status = 200) {
  const requests: InternalAxiosRequestConfig[] = []
  storage.set(STORAGE_KEYS.accessToken, 'test-token')
  apiClient.defaults.adapter = async (config) => {
    requests.push(config)
    return { data: { success: true, data }, status, statusText: 'OK', headers: {}, config }
  }
  return requests
}

const item = {
  id: '00000000-0000-4000-8000-000000000010',
  content: 'Explain the event loop in Node.js.',
  domain: 'TECHNICAL',
  difficulty: 'MEDIUM',
  createdAt: '2026-12-19T08:00:00.000Z',
  updatedAt: '2026-12-19T08:30:00.000Z',
}
const page = {
  items: [item],
  totalPages: 1,
  currentPage: 1,
  pageNumber: 1,
  pageSize: BANK_PAGE_SIZE,
  hasPrevious: false,
  hasNext: false,
}

test('list reads the shared bank for any user, sending only set filters', async () => {
  const requests = recordRequests(page)

  expect(await systemQuestionBankService.list()).toEqual(page)
  await systemQuestionBankService.list(2, {
    domain: 'BEHAVIORAL',
    difficulty: '',
    search: '  team ',
  })

  expect(requests[0].method).toBe('get')
  expect(requests[0].url).toBe('/question-bank/system')
  expect(requests[0].params).toEqual({ pageNumber: 1, pageSize: BANK_PAGE_SIZE })
  expect(requests[0].headers.Authorization).toBe('Bearer test-token')
  expect(requests[1].params).toEqual({
    pageNumber: 2,
    pageSize: BANK_PAGE_SIZE,
    domain: 'BEHAVIORAL',
    search: 'team',
  })
})

test('adminList reads the admin table endpoint', async () => {
  const requests = recordRequests(page)

  await systemQuestionBankService.adminList(3, {
    domain: '',
    difficulty: 'HARD',
    search: '',
  })

  expect(requests[0].method).toBe('get')
  expect(requests[0].url).toBe('/admin/system-questions')
  expect(requests[0].params).toEqual({
    pageNumber: 3,
    pageSize: BANK_PAGE_SIZE,
    difficulty: 'HARD',
  })
})

test('create posts the new question and returns it', async () => {
  const requests = recordRequests({ ...item, createdByEmail: 'admin@example.com' })
  const payload = {
    content: item.content,
    domain: 'TECHNICAL' as const,
    difficulty: 'MEDIUM' as const,
  }

  const created = await systemQuestionBankService.create(payload)

  expect(created.createdByEmail).toBe('admin@example.com')
  expect(requests[0].method).toBe('post')
  expect(requests[0].url).toBe('/admin/system-questions')
  expect(JSON.parse(requests[0].data as string)).toEqual(payload)
})

test('update patches only the changed fields of one item', async () => {
  const requests = recordRequests(item)

  await systemQuestionBankService.update(item.id, { difficulty: 'HARD' })

  expect(requests[0].method).toBe('patch')
  expect(requests[0].url).toBe(`/admin/system-questions/${item.id}`)
  expect(JSON.parse(requests[0].data as string)).toEqual({ difficulty: 'HARD' })
})

test('remove deletes one item', async () => {
  const requests = recordRequests(null)

  await systemQuestionBankService.remove(item.id)

  expect(requests[0].method).toBe('delete')
  expect(requests[0].url).toBe(`/admin/system-questions/${item.id}`)
})

test('useInSession sends source SYSTEM only when asked, keeping old calls unchanged', async () => {
  const requests = recordRequests({ sessionPublicId: 's-1', questions: [] })

  await questionBankService.useInSession('s-1', ['a', 'b', 'c'])
  await questionBankService.useInSession('s-1', ['a', 'b', 'c'], 'SYSTEM')

  expect(requests[0].url).toBe('/interview-session/s-1/questions/from-bank')
  expect(JSON.parse(requests[0].data as string)).toEqual({ itemPublicIds: ['a', 'b', 'c'] })
  expect(JSON.parse(requests[1].data as string)).toEqual({
    itemPublicIds: ['a', 'b', 'c'],
    source: 'SYSTEM',
  })
})
