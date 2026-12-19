import { Badge, Button } from '@/components/ui'
import { DIFFICULTY_LABEL, DIFFICULTY_TONE, DOMAIN_LABEL, DOMAIN_TONE } from '@/constants/interview'
import type { AdminSystemQuestion } from '@/types/systemQuestionBank'
import { formatDateTime } from '@/utils/format'

export interface SystemQuestionTableProps {
  items: AdminSystemQuestion[]
  disabled: boolean
  onEdit: (item: AdminSystemQuestion) => void
  onDelete: (item: AdminSystemQuestion) => void
}

const HEAD = 'px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-content-subtle'

/** Bảng quản lý; cuộn ngang trên màn hẹp thay vì vỡ bố cục. */
export function SystemQuestionTable({
  items,
  disabled,
  onEdit,
  onDelete,
}: SystemQuestionTableProps) {
  return (
    <div className="overflow-x-auto rounded-card border border-border bg-surface">
      <table className="w-full min-w-[56rem] border-collapse text-sm">
        <caption className="sr-only">Câu hỏi của ngân hàng chung</caption>
        <thead className="border-b border-border bg-surface-muted">
          <tr>
            <th scope="col" className={HEAD}>
              Nội dung
            </th>
            <th scope="col" className={HEAD}>
              Lĩnh vực
            </th>
            <th scope="col" className={HEAD}>
              Độ khó
            </th>
            <th scope="col" className={HEAD}>
              Người tạo
            </th>
            <th scope="col" className={HEAD}>
              Cập nhật lúc
            </th>
            <th scope="col" className={`${HEAD} text-right`}>
              Thao tác
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-b border-border last:border-b-0 align-top">
              <td className="max-w-md px-3 py-3 wrap-anywhere text-content">{item.content}</td>
              <td className="px-3 py-3">
                <Badge tone={DOMAIN_TONE[item.domain]}>{DOMAIN_LABEL[item.domain]}</Badge>
              </td>
              <td className="px-3 py-3">
                <Badge tone={DIFFICULTY_TONE[item.difficulty]}>
                  {DIFFICULTY_LABEL[item.difficulty]}
                </Badge>
              </td>
              <td className="px-3 py-3 text-content-muted">
                {item.createdByEmail ?? (
                  <span className="text-content-subtle">Đã xoá tài khoản</span>
                )}
              </td>
              <td className="px-3 py-3 whitespace-nowrap text-content-muted">
                {formatDateTime(item.updatedAt)}
              </td>
              <td className="px-3 py-3">
                <div className="flex justify-end gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={disabled}
                    aria-label={`Sửa câu: ${item.content}`}
                    onClick={() => onEdit(item)}
                  >
                    Sửa
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={disabled}
                    aria-label={`Xoá câu: ${item.content}`}
                    onClick={() => onDelete(item)}
                  >
                    Xoá
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
