import { render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'

import { DeviceCheck } from './DeviceCheck'

function fakeStream(video: boolean, audio: boolean) {
  const live = [{ readyState: 'live' }]
  return {
    getVideoTracks: () => (video ? live : []),
    getAudioTracks: () => (audio ? live : []),
  } as unknown as MediaStream
}

function row(name: string) {
  return within(screen.getByRole('list', { name: 'Kiểm tra thiết bị' }))
    .getByText(name)
    .closest('li')!
}

test('reports camera and micro as off before the devices are enabled', () => {
  render(<DeviceCheck status="idle" stream={null} />)
  expect(within(row('Camera')).getByText('Chưa bật')).toBeInTheDocument()
  expect(within(row('Micro')).getByText('Chưa bật')).toBeInTheDocument()
})

test('reports each device from its own live track', () => {
  render(<DeviceCheck status="ready" stream={fakeStream(true, false)} />)
  expect(within(row('Camera')).getByText('Hoạt động')).toBeInTheDocument()
  expect(within(row('Micro')).getByText('Chưa bật')).toBeInTheDocument()
})

test('shows a pending state while permission is requested', () => {
  render(<DeviceCheck status="requesting" stream={null} />)
  expect(within(row('Camera')).getByText('Chờ quyền')).toBeInTheDocument()
})
