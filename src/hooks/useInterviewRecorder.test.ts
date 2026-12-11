import { act, renderHook } from '@testing-library/react'
import { expect, test, vi } from 'vitest'

import { useInterviewRecorder } from './useInterviewRecorder'

import { mockMediaDevices } from '@/test/mediaDevices'

/** Video nhỏ thì upload nhanh: chặn độ phân giải, khung hình và bitrate. */
async function record() {
  const { result } = renderHook(() => useInterviewRecorder())
  await act(() => result.current.enableDevices())
  act(() => result.current.startRecording('one'))
}

test('asks for a small video without failing on devices that cannot provide it', async () => {
  const { getUserMedia } = mockMediaDevices()
  await record()

  expect(getUserMedia).toHaveBeenCalledWith({
    audio: true,
    video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24 } },
  })
})

test.each([true, false])('caps the bitrate (browser reports a MIME type: %s)', async (hasType) => {
  const { FakeRecorder } = mockMediaDevices()
  vi.spyOn(FakeRecorder, 'isTypeSupported').mockReturnValue(hasType)
  await record()

  expect(FakeRecorder.instances[0].options).toEqual({
    videoBitsPerSecond: 500_000,
    audioBitsPerSecond: 64_000,
    ...(hasType ? { mimeType: 'video/webm;codecs=vp9,opus' } : {}),
  })
})
