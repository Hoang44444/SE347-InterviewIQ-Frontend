import axios from 'axios'
import type { InternalAxiosRequestConfig } from 'axios'
import { afterEach, expect, test, vi } from 'vitest'

import { apiClient, setSessionExpiredHandler } from './apiClient'
import { interviewService } from './interviewService'

import { API_URL, STORAGE_KEYS } from '@/constants'
import { GENERATE_QUESTIONS_TIMEOUT } from '@/constants/interview'
import { answer, signedParams } from '@/test/interviewFixtures'
import { generatedQuestions, sessionDetail } from '@/test/sessionFixtures'
import { storage } from '@/utils/storage'

test('lists session pages and starts without a body using the authenticated client and envelope', async () => {
  const requests: InternalAxiosRequestConfig[] = []
  const page = {
    items: [
      {
        sessionPublicId: 'session',
        cvPublicId: null,
        jobDescription: null,
        title: 'Session',
        status: 'CREATED',
        totalQuestion: 0,
        createdAt: '2026-10-13',
      },
    ],
    totalPages: 3,
    currentPage: 2,
    pageNumber: 2,
    pageSize: 20,
    hasPrevious: true,
    hasNext: true,
  }
  const started = {
    sessionPublicId: 'session',
    status: 'IN_PROGRESS',
    startedAt: '2026-10-13T08:00:00.000Z',
  }
  apiClient.defaults.adapter = async (config) => {
    requests.push(config)
    return {
      data: { success: true, data: config.method === 'post' ? started : page },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }
  }
  storage.set(STORAGE_KEYS.accessToken, 'test-token')
  expect(await interviewService.listSessions(2, 20)).toEqual(page)
  expect(await interviewService.listSessions()).toEqual(page)
  expect(await interviewService.startSession('session')).toEqual(started)
  expect(requests.map(({ method, url, params }) => [method, url, params])).toEqual([
    ['get', '/interview-session', { pageNumber: 2, pageSize: 20 }],
    ['get', '/interview-session', { pageNumber: 1, pageSize: 20 }],
    ['post', '/interview-session/session/start', undefined],
  ])
  expect(requests[2].data).toBeUndefined()
  for (const request of requests) expect(request.headers.Authorization).toBe('Bearer test-token')
})

const originalAdapter = apiClient.defaults.adapter
afterEach(() => {
  apiClient.defaults.adapter = originalAdapter
  localStorage.clear()
})

test('session API 401 refreshes the token pair once and retries with the new access token', async () => {
  const sentTokens: unknown[] = []
  const started = { sessionPublicId: 'session', status: 'IN_PROGRESS', startedAt: '2026-10-13' }
  storage.set(STORAGE_KEYS.accessToken, 'expired-token')
  storage.set(STORAGE_KEYS.refreshToken, 'refresh-token')
  apiClient.defaults.adapter = async (config) => {
    sentTokens.push(config.headers.Authorization)
    if (config.headers.Authorization === 'Bearer expired-token') {
      throw { config, response: { status: 401, data: { message: 'Unauthorized' } } }
    }
    return {
      data: { success: true, data: started },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }
  }
  const refresh = vi.spyOn(axios, 'post').mockResolvedValue({
    data: { success: true, data: { accessToken: 'new-access', refreshToken: 'new-refresh' } },
  })

  expect(await interviewService.startSession('session')).toEqual(started)
  expect(refresh).toHaveBeenCalledTimes(1)
  expect(refresh.mock.calls[0].slice(0, 2)).toEqual([
    `${API_URL}/auth/refresh`,
    { refreshToken: 'refresh-token' },
  ])
  expect(sentTokens).toEqual(['Bearer expired-token', 'Bearer new-access'])
  expect(storage.get(STORAGE_KEYS.refreshToken)).toBe('new-refresh')
})

test('session API 401 with a rejected refresh token clears credentials and ends the session', async () => {
  const onSessionExpired = vi.fn()
  const unregister = setSessionExpiredHandler(onSessionExpired)
  storage.set(STORAGE_KEYS.accessToken, 'expired-token')
  storage.set(STORAGE_KEYS.refreshToken, 'refresh-token')
  storage.set(STORAGE_KEYS.user, { id: 'user' })
  apiClient.defaults.adapter = async (config) => {
    throw { config, response: { status: 401, data: { message: 'Unauthorized' } } }
  }
  vi.spyOn(axios, 'post').mockRejectedValue({
    isAxiosError: true,
    response: { status: 401, data: { message: 'Invalid refresh token' } },
  })

  await expect(interviewService.startSession('session')).rejects.toMatchObject({ status: 401 })
  expect(onSessionExpired).toHaveBeenCalledExactlyOnceWith(true)
  for (const key of Object.values(STORAGE_KEYS)) expect(storage.get(key)).toBeNull()
  unregister()
})

test('signs, PUTs only asset/transcript, submits and reads status through authenticated API', async () => {
  const requests: InternalAxiosRequestConfig[] = []
  const submission = { sessionPublicId: 'session', jobId: 'job', status: 'QUEUED' }
  const job = {
    jobId: 'job',
    sessionId: 'session',
    status: 'PROCESSING',
    createdAt: '2026-10-12T10:00:00.000Z',
    completedAt: null,
  }
  const responses = [signedParams, answer, submission, job]
  apiClient.defaults.adapter = async (config) => {
    requests.push(config)
    return {
      data: { success: true, data: responses.shift() },
      status: config.url?.endsWith('submit') ? 202 : 200,
      statusText: 'OK',
      headers: {},
      config,
    }
  }
  storage.set(STORAGE_KEYS.accessToken, 'test-token')
  expect(await interviewService.getAnswerSignedParams('session', 'one')).toEqual(signedParams)
  expect(
    await interviewService.submitAnswer('session', 'one', {
      cloudinaryPublicId: signedParams.cloudinaryPublicId,
      transcript: '',
    }),
  ).toEqual(answer)
  expect(
    await interviewService.finishSession('session', {
      cvPublicId: 'cv',
      totalQuestions: 2,
      durationSeconds: 40,
    }),
  ).toEqual(submission)
  expect(await interviewService.getScoringJobStatus('job')).toEqual(job)
  expect(requests.map(({ method, url }) => [method, url])).toEqual([
    ['post', '/interview-session/session/questions/one/answer/signed-params'],
    ['put', '/interview-session/session/questions/one/answer'],
    ['post', '/interview-session/session/submit'],
    ['get', '/scoring/jobs/job/status'],
  ])
  expect(requests[0].data).toBeUndefined()
  expect(JSON.parse(requests[1].data)).toEqual({
    cloudinaryPublicId: signedParams.cloudinaryPublicId,
    transcript: '',
  })
  expect(JSON.parse(requests[2].data)).toEqual({
    cvPublicId: 'cv',
    totalQuestions: 2,
    durationSeconds: 40,
  })
  for (const request of requests) expect(request.headers.Authorization).toBe('Bearer test-token')
})

test('normalizes backend failures for answer conflict handling', async () => {
  apiClient.defaults.adapter = async (config) => {
    throw {
      response: { status: 409, data: { message: 'Session closed', code: 'SESSION_CLOSED' } },
      config,
    }
  }
  await expect(interviewService.getAnswerSignedParams('session', 'one')).rejects.toMatchObject({
    status: 409,
    message: 'Session closed',
  })
})

test('uploads video with all signed fields, matching file extension and no bearer/JSON headers', async () => {
  storage.set(STORAGE_KEYS.accessToken, 'must-not-reach-cloudinary')
  const fetcher = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ public_id: signedParams.cloudinaryPublicId }),
  })
  vi.stubGlobal('fetch', fetcher)
  for (const [mimeType, filename] of [
    ['video/webm;codecs=vp9,opus', 'answer.webm'],
    ['video/mp4', 'answer.mp4'],
  ]) {
    const blob = new Blob(['video'], { type: mimeType })
    expect(
      await interviewService.uploadAnswerVideo(signedParams, {
        questionId: 'one',
        blob,
        mimeType,
        durationSeconds: 1,
        url: 'blob:test',
      }),
    ).toBe(signedParams.cloudinaryPublicId)
    const [url, options] = fetcher.mock.lastCall!
    expect(url).toBe(signedParams.uploadUrl)
    expect(options.method).toBe('POST')
    expect(options.headers).toBeUndefined()
    expect(options.credentials).toBe('omit')
    const form = options.body as FormData
    expect((form.get('file') as File).name).toBe(filename)
    expect(Object.fromEntries([...form.entries()].filter(([key]) => key !== 'file'))).toEqual({
      api_key: 'public-key',
      timestamp: '1791799200',
      signature: 'server-signature',
      public_id: signedParams.cloudinaryPublicId,
      allowed_formats: 'mp4,webm',
      overwrite: 'false',
    })
  }
})

test('sends asset_folder when the signature includes one', async () => {
  const fetcher = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ public_id: signedParams.cloudinaryPublicId }),
  })
  vi.stubGlobal('fetch', fetcher)
  const blob = new Blob(['video'], { type: 'video/webm' })

  await interviewService.uploadAnswerVideo(
    { ...signedParams, assetFolder: 'InterviewIQ/video' },
    { questionId: 'one', blob, mimeType: blob.type, durationSeconds: 1, url: 'blob:test' },
  )

  const form = fetcher.mock.lastCall![1].body as FormData
  expect(form.get('asset_folder')).toBe('InterviewIQ/video')
})

test.each([
  new Blob([], { type: 'video/webm' }),
  new Blob(['video'], { type: 'audio/webm' }),
  new Blob(['video'], { type: 'video/quicktime' }),
  new Blob(['123456'], { type: 'video/webm' }),
])('rejects invalid/oversized video before network upload', async (blob) => {
  const fetcher = vi.fn()
  vi.stubGlobal('fetch', fetcher)
  await expect(
    interviewService.uploadAnswerVideo(
      { ...signedParams, maxFileSizeBytes: 5 },
      {
        questionId: 'one',
        blob,
        mimeType: blob.type,
        durationSeconds: 1,
        url: 'blob:test',
      },
    ),
  ).rejects.toThrow()
  expect(fetcher).not.toHaveBeenCalled()
})

test('accepts the exact size limit and rejects failed or mismatched provider responses', async () => {
  const blob = new Blob(['12345'], { type: 'video/webm' })
  const file = {
    questionId: 'one',
    blob,
    mimeType: blob.type,
    durationSeconds: 1,
    url: 'blob:test',
  }
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ public_id: signedParams.cloudinaryPublicId }),
    })
    .mockResolvedValueOnce({ ok: false })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ public_id: 'wrong' }) })
  vi.stubGlobal('fetch', fetcher)
  expect(
    await interviewService.uploadAnswerVideo({ ...signedParams, maxFileSizeBytes: 5 }, file),
  ).toBe(signedParams.cloudinaryPublicId)
  await expect(interviewService.uploadAnswerVideo(signedParams, file)).rejects.toThrow()
  await expect(interviewService.uploadAnswerVideo(signedParams, file)).rejects.toThrow()
})

test('generates questions with a long timeout, sending a body only when count is given', async () => {
  const requests: InternalAxiosRequestConfig[] = []
  apiClient.defaults.adapter = async (config) => {
    requests.push(config)
    return {
      data: { success: true, data: generatedQuestions },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }
  }
  const id = generatedQuestions.sessionPublicId
  const url = `/interview-session/${id}/questions`

  expect(await interviewService.generateQuestions(id)).toEqual(generatedQuestions)
  await interviewService.generateQuestions(id, { count: 8 })
  await interviewService.generateQuestions(id, {
    count: 6,
    domain: 'TECHNICAL',
    difficulty: undefined,
  })
  expect(await interviewService.getSessionQuestions(id)).toEqual(generatedQuestions)

  expect(requests.map((request) => [request.method, request.url])).toEqual([
    ['post', `${url}/generate`],
    ['post', `${url}/generate`],
    ['post', `${url}/generate`],
    ['get', url],
  ])
  expect(requests[0].data).toBeUndefined()
  expect(JSON.parse(requests[1].data)).toEqual({ count: 8 })
  // trường undefined không được gửi lên
  expect(JSON.parse(requests[2].data)).toEqual({ count: 6, domain: 'TECHNICAL' })
  expect(requests[0].timeout).toBe(GENERATE_QUESTIONS_TIMEOUT)
  expect(requests[3].timeout).not.toBe(GENERATE_QUESTIONS_TIMEOUT)
})

test('regenerates one question with the long timeout and sends a body only for chosen fields', async () => {
  const requests: InternalAxiosRequestConfig[] = []
  apiClient.defaults.adapter = async (config) => {
    requests.push(config)
    return {
      data: { success: true, data: generatedQuestions },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }
  }
  const id = generatedQuestions.sessionPublicId
  const questionId = generatedQuestions.questions[0].publicId
  const url = `/interview-session/${id}/questions/${questionId}/regenerate`

  expect(await interviewService.regenerateQuestion(id, questionId)).toEqual(generatedQuestions)
  await interviewService.regenerateQuestion(id, questionId, { difficulty: 'HARD' })
  await interviewService.regenerateQuestion(id, questionId, {
    domain: 'BEHAVIORAL',
    difficulty: 'EASY',
  })

  expect(requests.map((request) => [request.method, request.url])).toEqual([
    ['post', url],
    ['post', url],
    ['post', url],
  ])
  expect(requests[0].data).toBeUndefined()
  expect(JSON.parse(requests[1].data)).toEqual({ difficulty: 'HARD' })
  expect(JSON.parse(requests[2].data)).toEqual({ domain: 'BEHAVIORAL', difficulty: 'EASY' })
  for (const request of requests) expect(request.timeout).toBe(GENERATE_QUESTIONS_TIMEOUT)
})

function respondWith(data: unknown) {
  const requests: InternalAxiosRequestConfig[] = []
  apiClient.defaults.adapter = async (config) => {
    requests.push(config)
    return { data: { success: true, data }, status: 200, statusText: 'OK', headers: {}, config }
  }
  return requests
}

test('room info comes from the interview detail, keeping the CV needed to submit', async () => {
  const requests = respondWith(sessionDetail)

  expect(await interviewService.getById(sessionDetail.id)).toEqual({
    id: sessionDetail.id,
    title: sessionDetail.title,
    cvPublicId: sessionDetail.cv!.id,
    startedAt: sessionDetail.startedAt,
    savedAnswers: [],
  })
  expect(requests[0].url).toBe(`/interviews/${sessionDetail.id}`)
})

test('room info carries the answers already saved, skipping ones without a video', async () => {
  const question = { orderIndex: 1, content: 'Q', domain: 'TECHNICAL', difficulty: 'EASY' }
  respondWith({
    ...sessionDetail,
    questions: [
      {
        ...question,
        id: 'a',
        answer: { videoUrl: 'https://v/a.webm', durationSeconds: 9, transcript: 'xin chào' },
      },
      { ...question, id: 'b', answer: null },
      { ...question, id: 'c', answer: { videoUrl: null, durationSeconds: null, transcript: null } },
    ],
  })

  expect((await interviewService.getById(sessionDetail.id)).savedAnswers).toEqual([
    {
      questionPublicId: 'a',
      videoUrl: 'https://v/a.webm',
      durationSeconds: 9,
      transcript: 'xin chào',
    },
  ])
})

test('room info has no CV id when the CV was deleted', async () => {
  respondWith({ ...sessionDetail, cv: null })

  expect((await interviewService.getById(sessionDetail.id)).cvPublicId).toBeUndefined()
})

test('room questions come from the session question set, in order and keyed by publicId', async () => {
  const [first, second] = generatedQuestions.questions
  const requests = respondWith({ ...generatedQuestions, questions: [second, first] })
  const id = generatedQuestions.sessionPublicId

  expect(await interviewService.getQuestions(id)).toEqual(
    [first, second].map(({ publicId, content, domain, difficulty }) => ({
      id: publicId,
      content,
      domain,
      difficulty,
    })),
  )
  expect(requests[0].url).toBe(`/interview-session/${id}/questions`)
})
