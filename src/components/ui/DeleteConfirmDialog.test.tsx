import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { expect, test, vi } from 'vitest'

import { DeleteConfirmDialog, type DeleteConfirmDialogProps } from './DeleteConfirmDialog'

import { deferred } from '@/test/interviewFixtures'

function renderDialog(props: Partial<DeleteConfirmDialogProps> = {}) {
  const handlers = {
    onConfirm: vi.fn<() => Promise<boolean>>().mockResolvedValue(true),
    onDeleted: vi.fn(),
    onClose: vi.fn(),
  }
  render(
    <DeleteConfirmDialog
      open
      title="Xoá CV này?"
      description="File PDF sẽ bị xoá. Không thể hoàn tác."
      confirmLabel="Xoá CV"
      {...handlers}
      {...props}
    />,
  )
  const dialog = screen.getByRole('alertdialog', { name: 'Xoá CV này?' })
  return { dialog, ...handlers, ...props }
}

test('is an alert dialog named by its title and described by its text', () => {
  const { dialog } = renderDialog()
  expect(dialog).toHaveAccessibleDescription('File PDF sẽ bị xoá. Không thể hoàn tác.')
  expect(within(dialog).getByRole('button', { name: 'Huỷ' })).toBeInTheDocument()
  expect(within(dialog).getByRole('button', { name: 'Xoá CV' })).toBeInTheDocument()
})

test('cancel lets the dialog leave first, then closes without deleting', () => {
  vi.useFakeTimers()
  const { dialog, onClose, onConfirm } = renderDialog()

  fireEvent.click(within(dialog).getByRole('button', { name: 'Huỷ' }))
  expect(dialog).toHaveClass('is-gone')
  expect(dialog).not.toHaveClass('is-del')
  expect(onClose).not.toHaveBeenCalled()

  act(() => vi.advanceTimersByTime(320))
  expect(onClose).toHaveBeenCalledTimes(1)
  expect(onConfirm).not.toHaveBeenCalled()
})

test('Escape cancels the same way instead of closing at once', () => {
  vi.useFakeTimers()
  const { dialog, onClose } = renderDialog()

  const event = new Event('cancel', { cancelable: true })
  act(() => {
    dialog.dispatchEvent(event)
  })
  expect(event.defaultPrevented).toBe(true)
  act(() => vi.advanceTimersByTime(320))
  expect(onClose).toHaveBeenCalledTimes(1)
})

test('a confirmed delete plays the trash can, leaves, then reports once', async () => {
  vi.useFakeTimers()
  const pending = deferred<boolean>()
  const { dialog, onConfirm, onDeleted, onClose } = renderDialog({
    onConfirm: vi.fn(() => pending.promise),
  })
  const confirm = within(dialog).getByRole('button', { name: 'Xoá CV' })
  const cancel = within(dialog).getByRole('button', { name: 'Huỷ' })

  fireEvent.click(confirm)
  fireEvent.click(confirm)
  expect(onConfirm).toHaveBeenCalledTimes(1)
  // đang chờ máy chủ: hai nút khoá nhưng vẫn giữ được focus, Huỷ không làm gì
  expect(confirm).toHaveAttribute('aria-disabled', 'true')
  expect(confirm).toHaveAttribute('aria-busy', 'true')
  fireEvent.click(cancel)
  expect(onClose).not.toHaveBeenCalled()

  await act(async () => pending.resolve(true))
  expect(dialog).toHaveClass('is-del')
  act(() => vi.advanceTimersByTime(1350))
  expect(dialog).toHaveClass('is-del', 'is-gone')
  expect(onDeleted).not.toHaveBeenCalled()
  act(() => vi.advanceTimersByTime(320))
  expect(onDeleted).toHaveBeenCalledTimes(1)
  expect(onClose).not.toHaveBeenCalled()
})

test('a delete that did not go through keeps the dialog open to retry', async () => {
  const { dialog, onDeleted } = renderDialog({
    onConfirm: vi.fn().mockResolvedValue(false),
    error: 'Máy chủ đang gặp sự cố',
  })
  const confirm = within(dialog).getByRole('button', { name: 'Xoá CV' })

  await act(async () => fireEvent.click(confirm))
  expect(within(dialog).getByRole('alert')).toHaveTextContent('Máy chủ đang gặp sự cố')
  expect(confirm).not.toHaveAttribute('aria-disabled')
  expect(dialog).not.toHaveClass('is-del')
  expect(onDeleted).not.toHaveBeenCalled()
})

test('with reduced motion the delete still finishes, just quicker', async () => {
  vi.useFakeTimers()
  // jsdom không có matchMedia: gắn tạm một bản trả lời "đang bật giảm chuyển động".
  window.matchMedia = ((query: string) => ({ matches: query.includes('reduce') })) as never
  try {
    const { dialog, onDeleted } = renderDialog()

    await act(async () => fireEvent.click(within(dialog).getByRole('button', { name: 'Xoá CV' })))
    expect(dialog).toHaveClass('is-del')
    act(() => vi.advanceTimersByTime(199))
    expect(dialog).not.toHaveClass('is-gone')
    // 200ms để thấy nút đã bấm, rồi đóng ngay không chờ hiệu ứng rời đi
    act(() => vi.advanceTimersByTime(1))
    act(() => vi.runOnlyPendingTimers())
    expect(onDeleted).toHaveBeenCalledTimes(1)
  } finally {
    Reflect.deleteProperty(window, 'matchMedia')
  }
})
