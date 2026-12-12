import { act, renderHook } from '@testing-library/react'
import { expect, test, vi } from 'vitest'

import { useAnswerSubmission } from './useAnswerSubmission'

import { answer, deferred, recording, signedParams } from '@/test/interviewFixtures'
import { roomService } from '@/test/roomService'
import type { EmotionSummary } from '@/types/emotion'
import type { Answer, InterviewRoomService } from '@/types/interview'

const emotionSummary: EmotionSummary = {
  sampleIntervalMs: 2000,
  sampleCount: 3,
  validSampleCount: 3,
  distribution: { neutral: 0.67, positive: 0.33 },
  gazeAwayRatio: 0,
  dominant: 'neutral',
  timeline: [{ t: 0, state: 'neutral', gazeAway: false }],
}

function setup(service: InterviewRoomService = roomService()) {
  const view = renderHook(() => useAnswerSubmission('session', service))
  return { service, ...view }
}

type Hook = ReturnType<typeof setup>['result']

/** Xếp một câu vào hàng đợi và chờ nó chạy xong (kể cả khi lỗi). */
async function send(result: Hook, ...args: Parameters<Hook['current']['enqueue']>) {
  let outcome: unknown
  await act(async () => {
    outcome = await result.current.enqueue(...args)?.catch((cause: unknown) => cause)
  })
  return outcome
}

test('sends the emotion summary with the answer, and leaves it out when there is none', async () => {
  const { service, result } = setup()
  await send(result, 'one', 'text', recording(), emotionSummary)
  expect(service.submitAnswer).toHaveBeenLastCalledWith('session', 'one', {
    cloudinaryPublicId: signedParams.cloudinaryPublicId,
    transcript: 'text',
    emotionSummary,
  })

  await send(result, 'two', 'text', recording('two'), null)
  expect(service.submitAnswer).toHaveBeenLastCalledWith('session', 'two', {
    cloudinaryPublicId: signedParams.cloudinaryPublicId,
    transcript: 'text',
  })
})

test('uploads one answer at a time, in the order they were queued', async () => {
  const service = roomService()
  const first = deferred<string>()
  vi.mocked(service.uploadAnswerVideo).mockReturnValueOnce(first.promise)
  const { result } = setup(service)

  await act(async () => {
    void result.current.enqueue('one', '', recording('one'))
    void result.current.enqueue('two', '', recording('two'))
  })
  expect(result.current.uploads.one.status).toBe('uploading')
  expect(result.current.uploads.two.status).toBe('queued')
  expect(result.current.pendingCount).toBe(2)
  expect(service.getAnswerSignedParams).toHaveBeenCalledTimes(1)

  await act(async () => {
    first.resolve(signedParams.cloudinaryPublicId)
  })
  expect(vi.mocked(service.submitAnswer).mock.calls.map((call) => call[1])).toEqual(['one', 'two'])
  expect(result.current.uploads).toEqual({})
  expect(result.current.pendingCount).toBe(0)
  expect(Object.keys(result.current.savedAnswers)).toEqual(['one', 'two'])
})

test('a failed job does not stop the queue and can be queued again', async () => {
  const service = roomService()
  vi.mocked(service.submitAnswer).mockRejectedValueOnce({ status: 500, message: 'Save failed' })
  const { result } = setup(service)
  const file = recording('one')

  await act(async () => {
    result.current.enqueue('one', ' first ', file, emotionSummary)?.catch(() => {})
    void result.current.enqueue('two', '', recording('two'))
  })
  expect(result.current.uploads).toEqual({ one: { status: 'failed', error: 'Save failed' } })
  expect(result.current.savedAnswers.two).toBeDefined()
  expect(result.current.pendingCount).toBe(0)

  await send(result, 'one', ' first ', file, emotionSummary)
  expect(service.uploadAnswerVideo).toHaveBeenCalledTimes(2)
  expect(service.submitAnswer).toHaveBeenLastCalledWith('session', 'one', {
    cloudinaryPublicId: signedParams.cloudinaryPublicId,
    transcript: ' first ',
    emotionSummary,
  })
  expect(result.current.uploads).toEqual({})
})

test('keeps the uploaded asset for a failed PUT when only the transcript changes', async () => {
  const service = roomService()
  vi.mocked(service.submitAnswer).mockRejectedValueOnce({ status: 500, message: 'Save failed' })
  const { result } = setup(service)
  const file = recording()
  await send(result, 'one', ' first ', file)
  expect(result.current.savedAnswers).toEqual({})

  await send(result, 'one', ' edited\n', file)
  expect(service.getAnswerSignedParams).toHaveBeenCalledTimes(1)
  expect(service.uploadAnswerVideo).toHaveBeenCalledTimes(1)
  expect(result.current.savedAnswers.one).toEqual({ ...answer, transcript: ' edited\n' })
})

test('a retake after a failure requires a new signed asset', async () => {
  const service = roomService()
  vi.mocked(service.submitAnswer).mockRejectedValueOnce({ status: 500, message: 'Save failed' })
  const { result } = setup(service)
  await send(result, 'one', '', recording())
  vi.mocked(service.uploadAnswerVideo).mockResolvedValue('new-asset')
  await send(result, 'one', '', recording())
  expect(service.getAnswerSignedParams).toHaveBeenCalledTimes(2)
  expect(service.submitAnswer).toHaveBeenLastCalledWith('session', 'one', {
    cloudinaryPublicId: 'new-asset',
    transcript: '',
  })
})

test('rejects missing video and overlong transcript before queueing, accepts exactly 50000', async () => {
  const { service, result } = setup()
  expect(() => result.current.enqueue('one', '', undefined)).toThrow()
  expect(() => result.current.enqueue('one', '', recording('two'))).toThrow()
  expect(() => result.current.enqueue('one', 'a'.repeat(50001), recording())).toThrow()
  expect(result.current.uploads).toEqual({})
  expect(service.getAnswerSignedParams).not.toHaveBeenCalled()

  await send(result, 'one', 'a'.repeat(50000), recording())
  expect(result.current.savedAnswers.one.transcript).toHaveLength(50000)
})

test('a queued or saved question cannot be queued again', async () => {
  const service = roomService()
  const pending = deferred<Answer>()
  vi.mocked(service.submitAnswer).mockReturnValue(pending.promise)
  const { result } = setup(service)
  await act(async () => {
    void result.current.enqueue('one', '', recording())
  })
  expect(result.current.uploads.one.status).toBe('saving')
  expect(result.current.enqueue('one', 'duplicate', recording())).toBeNull()

  await act(async () => {
    pending.resolve(answer)
  })
  expect(result.current.enqueue('one', 'edit', recording())).toBeNull()
  expect(service.submitAnswer).toHaveBeenCalledTimes(1)
})

test.each([404, 409])('HTTP %s stops the whole queue', async (status) => {
  const service = roomService()
  vi.mocked(service.getAnswerSignedParams).mockRejectedValueOnce({ status, message: 'Unavailable' })
  const { result } = setup(service)
  await act(async () => {
    result.current.enqueue('one', '', recording('one'))?.catch(() => {})
    void result.current.enqueue('two', '', recording('two'))
  })

  expect(result.current.blocked).toBe(true)
  expect(result.current.error).not.toBe('')
  expect(result.current.uploads.one.status).toBe('failed')
  expect(result.current.uploads.two.status).toBe('failed')
  expect(result.current.enqueue('two', '', recording('two'))).toBeNull()
  expect(service.getAnswerSignedParams).toHaveBeenCalledTimes(1)
})

test('stops the pipeline when the room is unmounted during signing', async () => {
  const service = roomService()
  const signing = deferred<typeof signedParams>()
  vi.mocked(service.getAnswerSignedParams).mockReturnValue(signing.promise)
  const { result, unmount } = setup(service)
  let first!: Promise<Answer | null> | null
  let second!: Promise<Answer | null> | null
  await act(async () => {
    first = result.current.enqueue('one', '', recording('one'))
    second = result.current.enqueue('two', '', recording('two'))
  })
  unmount()
  signing.resolve(signedParams)
  expect(await first).toBeNull()
  expect(await second).toBeNull()
  expect(service.uploadAnswerVideo).not.toHaveBeenCalled()
  expect(service.submitAnswer).not.toHaveBeenCalled()
  expect(service.getAnswerSignedParams).toHaveBeenCalledTimes(1)
})
