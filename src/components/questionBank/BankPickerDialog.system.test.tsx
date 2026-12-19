import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

import { BankPickerDialog } from './BankPickerDialog'

import { questionBankService } from '@/services/questionBankService'
import { systemQuestionBankService } from '@/services/systemQuestionBankService'
import { bankItems, bankPage } from '@/test/questionBankFixtures'
import type { SystemQuestionPage } from '@/types/systemQuestionBank'

afterEach(() => vi.restoreAllMocks())

const systemItems = bankItems.map((item, index) => ({
  ...item,
  id: `00000000-0000-4000-8000-0000000005${index}0`,
  content: `Câu chung số ${index + 1}`,
  updatedAt: item.createdAt,
}))

function renderPicker() {
  const personal = vi.spyOn(questionBankService, 'list').mockResolvedValue(bankPage())
  const shared = vi
    .spyOn(systemQuestionBankService, 'list')
    .mockResolvedValue(bankPage(systemItems) as SystemQuestionPage)
  const onConfirm = vi.fn().mockResolvedValue({ ok: true })
  render(
    <BankPickerDialog
      open
      onClose={vi.fn()}
      currentCount={0}
      isReplacing={false}
      onConfirm={onConfirm}
    />,
  )
  return { personal, shared, onConfirm }
}

test('opens on the personal bank and does not touch the shared one', async () => {
  const { personal, shared } = renderPicker()
  const dialog = screen.getByRole('dialog')
  await within(dialog).findByText(bankItems[0].content)
  expect(personal).toHaveBeenCalled()
  expect(shared).not.toHaveBeenCalled()
})

test('switching to the shared bank lists its items and confirms with source SYSTEM', async () => {
  const { onConfirm } = renderPicker()
  const dialog = screen.getByRole('dialog')
  await within(dialog).findByText(bankItems[0].content)

  fireEvent.click(within(dialog).getByRole('radio', { name: 'Ngân hàng chung' }))
  await within(dialog).findByText(systemItems[0].content)
  expect(within(dialog).queryByText(bankItems[0].content)).not.toBeInTheDocument()

  for (const item of systemItems.slice(0, 3)) {
    fireEvent.click(within(dialog).getByRole('checkbox', { name: new RegExp(item.content) }))
  }
  expect(dialog).toHaveTextContent('Đã chọn 3/10 câu')
  fireEvent.click(within(dialog).getByRole('button', { name: /^Dùng/ }))

  await waitFor(() =>
    expect(onConfirm).toHaveBeenCalledWith(
      systemItems.slice(0, 3).map((item) => item.id),
      'SYSTEM',
    ),
  )
})

test('switching bank clears the selection so the two banks never mix', async () => {
  const { onConfirm } = renderPicker()
  const dialog = screen.getByRole('dialog')
  await within(dialog).findByText(bankItems[0].content)

  fireEvent.click(within(dialog).getByRole('checkbox', { name: /Phân biệt tiến trình/ }))
  expect(dialog).toHaveTextContent('Đã chọn 1/10 câu')

  fireEvent.click(within(dialog).getByRole('radio', { name: 'Ngân hàng chung' }))
  await within(dialog).findByText(systemItems[0].content)
  expect(dialog).toHaveTextContent('Đã chọn 0/10 câu')
  expect(onConfirm).not.toHaveBeenCalled()
})

test('the shared bank has its own empty message', async () => {
  renderPicker()
  vi.spyOn(systemQuestionBankService, 'list').mockResolvedValue(bankPage([]) as SystemQuestionPage)
  const dialog = screen.getByRole('dialog')
  await within(dialog).findByText(bankItems[0].content)
  fireEvent.click(within(dialog).getByRole('radio', { name: 'Ngân hàng chung' }))
  expect(await within(dialog).findByText('Ngân hàng chung chưa có câu nào.')).toBeInTheDocument()
})
