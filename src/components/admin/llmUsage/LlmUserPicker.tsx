import { useEffect, useId, useRef, useState } from 'react'

import { Button, Input } from '@/components/ui'
import { ADMIN_SEARCH_DEBOUNCE_MS } from '@/hooks/useAdminUsers'
import { adminService } from '@/services/adminService'
import type { AdminUser, LlmUsageUser } from '@/types/admin'

const MAX_RESULTS = 6

interface LlmUserPickerProps {
  selected: LlmUsageUser | null
  onSelect: (user: LlmUsageUser) => void
  onClear: () => void
}

/** Ô tìm người dùng (debounce) + chip người đang được chọn. */
export function LlmUserPicker({ selected, onSelect, onClear }: LlmUserPickerProps) {
  const [text, setText] = useState('')
  const [results, setResults] = useState<AdminUser[]>([])
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const requestRef = useRef(0)
  const listId = useId()
  const query = text.trim()

  useEffect(() => {
    const request = ++requestRef.current
    if (query === '') {
      // Xoá ô tìm thì bỏ luôn danh sách cũ; việc này chạy ngay, không cần chờ debounce.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResults([])
      setStatus('idle')
      return
    }
    const timer = window.setTimeout(() => {
      setStatus('loading')
      adminService
        .listUsers(1, { search: query, role: '' })
        .then((page) => {
          if (request !== requestRef.current) return
          setResults(page.items.slice(0, MAX_RESULTS))
          setStatus('idle')
        })
        .catch(() => {
          if (request === requestRef.current) setStatus('error')
        })
    }, ADMIN_SEARCH_DEBOUNCE_MS)
    return () => {
      window.clearTimeout(timer)
      requestRef.current += 1
    }
  }, [query])

  function choose(user: AdminUser) {
    onSelect({ id: user.id, email: user.email, fullName: user.fullName })
    setText('')
  }

  const searched = query !== '' && status === 'idle'

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2" aria-live="polite">
        <span className="text-sm text-content-muted">Đang xem:</span>
        {selected ? (
          <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-surface-sunken py-1 pr-1 pl-3 text-sm font-medium text-brand-600">
            <span className="truncate" title={`${selected.fullName} (${selected.email})`}>
              {selected.fullName.trim() || selected.email}
            </span>
            <button
              type="button"
              onClick={onClear}
              aria-label={`Bỏ lọc người dùng ${selected.fullName.trim() || selected.email}`}
              className="flex size-6 items-center justify-center rounded-full hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-brand-600"
            >
              <span aria-hidden="true">×</span>
            </button>
          </span>
        ) : (
          <span className="rounded-full bg-surface-sunken px-3 py-1 text-sm text-content">
            Tất cả người dùng
          </span>
        )}
      </div>

      <div className="max-w-md">
        <Input
          label="Lọc theo người dùng"
          type="search"
          placeholder="Tìm theo tên hoặc email"
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-controls={listId}
          autoComplete="off"
        />
      </div>

      <div id={listId} role="region" aria-label="Kết quả tìm người dùng" className="max-w-md">
        {status === 'loading' && <p className="text-sm text-content-muted">Đang tìm…</p>}
        {status === 'error' && (
          <p role="alert" className="text-sm text-warning-700">
            Chưa tìm được người dùng.
          </p>
        )}
        {searched && results.length === 0 && (
          <p className="text-sm text-content-muted">Không có người dùng nào khớp.</p>
        )}
        {searched && results.length > 0 && (
          <ul className="divide-y divide-border rounded-card border border-border">
            {results.map((user) => (
              <li key={user.id}>
                <Button
                  variant="ghost"
                  className="h-auto w-full flex-col items-start gap-0 py-2 text-left"
                  onClick={() => choose(user)}
                  aria-label={`Chọn ${user.fullName} (${user.email})`}
                >
                  <span className="max-w-full truncate font-medium">{user.fullName}</span>
                  <span className="max-w-full truncate text-xs text-content-muted">
                    {user.email}
                  </span>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
