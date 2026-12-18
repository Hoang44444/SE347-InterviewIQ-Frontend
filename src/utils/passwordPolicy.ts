import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '@/constants/auth'

/*
 * Luật cho mật khẩu MỚI (đăng ký, đặt lại, đổi mật khẩu). Chép từ IsPasswordPolicy
 * của backend: src/modules/authentication/application/dtos/password-policy.decorator.ts.
 *
 * KHÔNG áp cho ô mật khẩu đang dùng (form đăng nhập, currentPassword): tài khoản
 * tạo trước khi có luật này vẫn phải đăng nhập được.
 *
 * Backend vẫn kiểm tra lại, đây chỉ để báo lỗi sớm. Backend đổi luật thì sửa đúng
 * một chỗ này — ba form đều đọc từ đây, không chép regex ra nơi khác.
 */

export type PasswordRuleId = 'length' | 'uppercase' | 'number' | 'special'

/** \p{Lu} để chữ in hoa tiếng Việt (Đ, Ă, Ơ...) cũng được tính là chữ in hoa. */
const UPPERCASE = /\p{Lu}/u
const DIGIT = /[0-9]/
/** Ký tự đặc biệt = không phải chữ, không phải số, không phải khoảng trắng. */
const SPECIAL_CHARACTER = /[^\p{L}\p{N}\s]/u

/** Câu hiện trong checklist dưới ô nhập, cũng dùng để dịch message của backend. */
const RULE_LABEL: Record<PasswordRuleId, string> = {
  length: `Từ ${PASSWORD_MIN_LENGTH} đến ${PASSWORD_MAX_LENGTH} ký tự`,
  uppercase: 'Có ít nhất 1 chữ in hoa',
  number: 'Có ít nhất 1 chữ số',
  special: 'Có ít nhất 1 ký tự đặc biệt (! @ $ ...), khoảng trắng không tính',
}

export interface PasswordRule {
  id: PasswordRuleId
  label: string
  test: (password: string) => boolean
}

/** Thứ tự ở đây là thứ tự hiện trên checklist. */
export const PASSWORD_RULES: readonly PasswordRule[] = [
  {
    id: 'length',
    label: RULE_LABEL.length,
    // Đếm theo ký tự như MinLength/MaxLength của class-validator, không theo byte.
    test: (password) =>
      password.length >= PASSWORD_MIN_LENGTH && password.length <= PASSWORD_MAX_LENGTH,
  },
  { id: 'uppercase', label: RULE_LABEL.uppercase, test: (password) => UPPERCASE.test(password) },
  { id: 'number', label: RULE_LABEL.number, test: (password) => DIGIT.test(password) },
  {
    id: 'special',
    label: RULE_LABEL.special,
    test: (password) => SPECIAL_CHARACTER.test(password),
  },
]

export interface PasswordRuleResult {
  id: PasswordRuleId
  label: string
  isMet: boolean
}

export interface PasswordCheck {
  /** Đạt mọi luật. Chuỗi rỗng luôn là false. */
  isValid: boolean
  /** Từng luật kèm trạng thái, đúng thứ tự hiện trên checklist. */
  results: PasswordRuleResult[]
  /** Id các luật còn thiếu. Rỗng khi isValid. */
  unmet: PasswordRuleId[]
}

/**
 * Soi mật khẩu theo TẤT CẢ luật một lượt, không dừng ở luật đầu tiên bị thiếu:
 * người dùng cần thấy cùng lúc mọi thứ còn thiếu chứ không phải sửa lần lượt.
 */
export function checkPassword(password: string): PasswordCheck {
  const results = PASSWORD_RULES.map(({ id, label, test }) => ({
    id,
    label,
    isMet: test(password),
  }))

  return {
    isValid: results.every(({ isMet }) => isMet),
    results,
    unmet: results.filter(({ isMet }) => !isMet).map(({ id }) => id),
  }
}

/**
 * Lỗi dưới ô nhập khi mật khẩu chưa đạt. Không liệt kê lại từng luật ở đây:
 * checklist ngay dưới ô đã tô đỏ đúng những luật còn thiếu.
 */
export const PASSWORD_INVALID_MESSAGE = 'Mật khẩu chưa đạt các yêu cầu bên dưới'

/**
 * Lỗi cho ô mật khẩu mới, dùng chung cho cả ba form. Trả undefined khi hợp lệ.
 * `emptyMessage` do form truyền vào để câu báo lỗi khớp nhãn của ô
 * ("mật khẩu" ở đăng ký, "mật khẩu mới" ở đổi/đặt lại).
 */
export function validateNewPassword(password: string, emptyMessage: string): string | undefined {
  if (!password) return emptyMessage
  return checkPassword(password).isValid ? undefined : PASSWORD_INVALID_MESSAGE
}

/*
 * Message validation của backend là tiếng Anh và đổi tiền tố theo từng field
 * ("Password ...", "New password ..."), nên nhận dạng theo phần đuôi.
 */
const SERVER_MESSAGE_RULES: readonly { pattern: RegExp; id: PasswordRuleId }[] = [
  // Khớp cả "must be at least 8 characters" và "must not exceed 72 characters".
  { pattern: /\d+ characters$/, id: 'length' },
  { pattern: /uppercase letter$/, id: 'uppercase' },
  { pattern: /one number$/, id: 'number' },
  { pattern: /special character$/, id: 'special' },
]

/** "... is required" và "... must be a string" đều nghĩa là ô đang trống. */
const SERVER_EMPTY_MESSAGE = /is required$|must be a string$/

const SERVER_EMPTY_LABEL = 'Vui lòng nhập mật khẩu'
/** Backend trả luật mà FE chưa biết: vẫn phải nói cho người dùng là ô này sai. */
const SERVER_UNKNOWN_LABEL = 'Mật khẩu không hợp lệ'

/**
 * Đổi danh sách message của backend thành câu tiếng Việt, bỏ câu trùng.
 * Dùng cho 400 BAD_REQUEST: FE validate rồi vẫn phải hiện ĐỦ lỗi server trả về,
 * phòng khi luật hai bên lệch nhau.
 */
export function translatePasswordErrors(messages: readonly string[]): string[] {
  const translated = messages.map((message) => {
    if (SERVER_EMPTY_MESSAGE.test(message)) return SERVER_EMPTY_LABEL
    const matched = SERVER_MESSAGE_RULES.find(({ pattern }) => pattern.test(message))
    return matched ? RULE_LABEL[matched.id] : SERVER_UNKNOWN_LABEL
  })
  return [...new Set(translated)]
}

/** "Có ít nhất 1 chữ số" → "có ít nhất 1 chữ số", để ghép được vào giữa câu. */
const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1)

/**
 * Gộp message 400 của backend thành một câu đặt dưới ô nhập. Hiện đủ mọi luật
 * backend chê chứ không chỉ luật đầu tiên — nếu luật hai bên lệch nhau thì
 * checklist của FE đang xanh hết, người dùng chỉ còn câu này để biết thiếu gì.
 */
export function formatPasswordServerError(messages: readonly string[]): string {
  const translated = translatePasswordErrors(messages)
  if (translated.length === 0) return PASSWORD_INVALID_MESSAGE
  if (translated.length === 1) return translated[0]
  return `Mật khẩu chưa đạt: ${translated.map(lowerFirst).join('; ')}`
}
