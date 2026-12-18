import { checkPassword } from '@/utils/passwordPolicy'
import { cn } from '@/utils/cn'

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-3.5 shrink-0" aria-hidden>
      <path
        d="M5 10.5l3.5 3.5L15 7"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function PendingIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-3.5 shrink-0" aria-hidden>
      <circle cx="10" cy="10" r="3.5" fill="currentColor" />
    </svg>
  )
}

export interface PasswordChecklistProps {
  /** Id của khối, để ô nhập trỏ tới bằng aria-describedby. */
  id: string
  password: string
  /**
   * Tô đỏ các luật chưa đạt. Chỉ bật sau khi người dùng bấm gửi (hoặc backend
   * trả 400): đang gõ dở mà đã đỏ lòm thì giống như bị mắng giữa câu.
   */
  showUnmet?: boolean
}

/**
 * Danh sách luật mật khẩu, cập nhật ngay khi gõ: đạt thì tick xanh. Hiện CÙNG LÚC
 * mọi luật còn thiếu, không bắt người dùng bấm gửi rồi sửa từng luật một.
 */
export function PasswordChecklist({ id, password, showUnmet = false }: PasswordChecklistProps) {
  const { results } = checkPassword(password)

  return (
    <div id={id} className="flex flex-col gap-1.5">
      <p className="text-xs text-content-subtle">Mật khẩu cần:</p>

      {/*
        aria-live: trình đọc màn hình đọc luật vừa đổi trạng thái trong lúc gõ,
        chứ không đọc lại cả danh sách sau mỗi ký tự.
      */}
      <ul aria-live="polite" className="flex flex-col gap-1">
        {results.map(({ id: ruleId, label, isMet }) => (
          <li
            key={ruleId}
            className={cn(
              'flex items-center gap-2 text-xs',
              isMet ? 'text-success-700' : showUnmet ? 'text-danger-700' : 'text-content-subtle',
            )}
          >
            {isMet ? <CheckIcon /> : <PendingIcon />}
            <span>
              {label}
              <span className="sr-only">{isMet ? ' (đã đạt)' : ' (chưa đạt)'}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
