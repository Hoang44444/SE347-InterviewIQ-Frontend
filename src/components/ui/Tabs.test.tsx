import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { expect, test } from 'vitest'

import { Tabs, type TabItem } from './Tabs'
import { tabPanelProps } from './tab-panel'

const items: TabItem<'a' | 'b' | 'c'>[] = [
  { id: 'a', label: 'Nhận xét' },
  { id: 'b', label: 'Từng câu' },
  { id: 'c', label: 'Thông tin', badge: <span>2</span> },
]

function Harness() {
  const [value, setValue] = useState<'a' | 'b' | 'c'>('a')
  return (
    <>
      <Tabs tabs={items} value={value} onChange={setValue} idPrefix="t" ariaLabel="Nội dung" />
      <div {...tabPanelProps('t', value)}>nội dung {value}</div>
    </>
  )
}

test('chỉ tab đang chọn nằm trong thứ tự Tab, vùng nội dung nối đúng với tab', () => {
  render(<Harness />)

  const tabs = screen.getAllByRole('tab')
  expect(tabs[0]).toHaveAttribute('aria-selected', 'true')
  expect(tabs[0]).toHaveAttribute('tabindex', '0')
  expect(tabs[1]).toHaveAttribute('tabindex', '-1')
  expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', tabs[0].id)
  expect(tabs[0]).toHaveAttribute('aria-controls', screen.getByRole('tabpanel').id)
})

test('mũi tên, Home và End chuyển tab và đưa focus theo', () => {
  render(<Harness />)
  const tablist = screen.getByRole('tablist', { name: 'Nội dung' })

  fireEvent.keyDown(tablist, { key: 'ArrowRight' })
  expect(screen.getByRole('tab', { name: 'Từng câu' })).toHaveAttribute('aria-selected', 'true')
  expect(screen.getByRole('tab', { name: 'Từng câu' })).toHaveFocus()

  fireEvent.keyDown(tablist, { key: 'End' })
  expect(screen.getByRole('tab', { name: /Thông tin/ })).toHaveAttribute('aria-selected', 'true')

  fireEvent.keyDown(tablist, { key: 'ArrowRight' })
  expect(screen.getByRole('tab', { name: 'Nhận xét' })).toHaveAttribute('aria-selected', 'true')

  fireEvent.keyDown(tablist, { key: 'ArrowLeft' })
  expect(screen.getByRole('tab', { name: /Thông tin/ })).toHaveAttribute('aria-selected', 'true')
})

test('bấm tab đổi nội dung', () => {
  render(<Harness />)

  fireEvent.click(screen.getByRole('tab', { name: 'Từng câu' }))
  expect(screen.getByRole('tabpanel')).toHaveTextContent('nội dung b')
})
