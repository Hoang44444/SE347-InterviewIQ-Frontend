import { useCallback, useEffect, useRef, useState } from 'react'

import { useQuestionBank } from './useQuestionBank'

import {
  describeSystemQuestionError,
  type SystemQuestionError,
} from '@/components/admin/questionBank/systemQuestionErrors'
import { systemQuestionBankService } from '@/services/systemQuestionBankService'
import type { ApiError } from '@/types/api'
import type {
  AdminSystemQuestion,
  SystemQuestionPatch,
  SystemQuestionPayload,
} from '@/types/systemQuestionBank'

export type SystemQuestionResult = { ok: true } | { ok: false; error: SystemQuestionError }

/**
 * Bảng quản trị ngân hàng chung: dùng lại trạng thái trang/lọc/tìm của `useQuestionBank`
 * (nguồn là `adminList`) và thêm thêm/sửa/xoá. Mỗi thao tác khoá bằng ref nên bấm đúp chỉ gửi một request.
 */
export function useAdminSystemQuestions() {
  const bank = useQuestionBank({ fetchPage: systemQuestionBankService.adminList })
  const { reload, changePage, page } = bank
  const [isSaving, setIsSaving] = useState(false)
  const lock = useRef(false)
  const pageRef = useRef(page)
  useEffect(() => {
    pageRef.current = page
  })

  const run = useCallback(
    async (
      action: 'create' | 'update' | 'delete',
      call: () => Promise<unknown>,
      afterOk: () => void,
    ): Promise<SystemQuestionResult | undefined> => {
      if (lock.current) return undefined
      lock.current = true
      setIsSaving(true)
      try {
        await call()
      } catch (cause) {
        const error = cause as ApiError
        // 401 do apiClient xử lý bằng cách chuyển tới trang đăng nhập.
        if (error.status === 401) return undefined
        const described = describeSystemQuestionError(error, action)
        if (described.isStale) reload()
        return { ok: false, error: described }
      } finally {
        lock.current = false
        setIsSaving(false)
      }
      afterOk()
      return { ok: true }
    },
    [reload],
  )

  const create = useCallback(
    (payload: SystemQuestionPayload) =>
      run('create', () => systemQuestionBankService.create(payload), reload),
    [run, reload],
  )

  const update = useCallback(
    (id: string, patch: SystemQuestionPatch) =>
      run('update', () => systemQuestionBankService.update(id, patch), reload),
    [run, reload],
  )

  const remove = useCallback(
    (id: string) =>
      run(
        'delete',
        () => systemQuestionBankService.remove(id),
        () => {
          const current = pageRef.current
          // Xoá câu cuối của trang sau thì lùi một trang để không đứng ở trang rỗng.
          if (current && current.items.length === 1 && current.currentPage > 1) {
            changePage(current.currentPage - 1)
          } else {
            reload()
          }
        },
      ),
    [run, reload, changePage],
  )

  return {
    ...bank,
    // `fetchPage` trả trang admin nên các dòng có thêm `createdByEmail`.
    items: bank.items as AdminSystemQuestion[],
    isSaving,
    create,
    update,
    remove,
  }
}
