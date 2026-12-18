import { describe, expect, test } from 'vitest'

import {
  PASSWORD_INVALID_MESSAGE,
  checkPassword,
  translatePasswordErrors,
  validateNewPassword,
} from './passwordPolicy'

import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '@/constants/auth'

/*
 * Luật mật khẩu phải giống hệt IsPasswordPolicy của backend, nếu không người dùng
 * sẽ bị 400 sau khi FE đã nói là hợp lệ (hoặc bị FE chặn trong khi backend cho qua).
 * Các case dưới đây chốt từng luật một và chốt cả việc gom nhiều luật thiếu.
 */

describe('checkPassword', () => {
  test.each([
    // [mật khẩu, các luật còn thiếu]
    ['password', ['uppercase', 'number', 'special']],
    ['Password1', ['special']],
    ['Password!', ['number']],
    ['password1!', ['uppercase']],
    // Khoảng trắng KHÔNG được tính là ký tự đặc biệt.
    ['Pass 1word', ['special']],
    ['Pass1!', ['length']],
  ])('%s còn thiếu %j', (password, unmet) => {
    const check = checkPassword(password)
    expect(check.isValid).toBe(false)
    expect(check.unmet).toEqual(unmet)
  })

  test.each([
    'Str0ngPass!',
    // Chữ in hoa tiếng Việt (Đ) phải được tính như A-Z, nhờ \p{Lu}.
    'đăngký1@Đ',
  ])('%s đạt mọi luật', (password) => {
    const check = checkPassword(password)
    expect(check.isValid).toBe(true)
    expect(check.unmet).toEqual([])
  })

  test('ô trống thì mọi luật đều chưa đạt', () => {
    const check = checkPassword('')
    expect(check.isValid).toBe(false)
    expect(check.unmet).toEqual(['length', 'uppercase', 'number', 'special'])
  })

  test('hiện mọi luật còn thiếu cùng lúc, không chỉ luật đầu tiên', () => {
    // 'abc' thiếu cả 4 luật: ngắn, không hoa, không số, không ký tự đặc biệt.
    const check = checkPassword('abc')
    expect(check.results).toHaveLength(4)
    expect(check.results.every(({ isMet }) => !isMet)).toBe(true)
  })

  test('đúng mốc độ dài tối thiểu và tối đa của backend', () => {
    // 'A1!' là 3 ký tự phụ, phần còn lại nhồi 'a' cho đủ độ dài cần kiểm.
    const atLimit = (length: number) => `A1!${'a'.repeat(length - 3)}`

    expect(checkPassword(atLimit(PASSWORD_MIN_LENGTH)).isValid).toBe(true)
    expect(checkPassword(atLimit(PASSWORD_MIN_LENGTH - 1)).unmet).toEqual(['length'])
    expect(checkPassword(atLimit(PASSWORD_MAX_LENGTH)).isValid).toBe(true)
    expect(checkPassword(atLimit(PASSWORD_MAX_LENGTH + 1)).unmet).toEqual(['length'])
  })
})

describe('validateNewPassword', () => {
  test('ô trống dùng đúng câu mà form truyền vào', () => {
    expect(validateNewPassword('', 'Vui lòng nhập mật khẩu mới')).toBe('Vui lòng nhập mật khẩu mới')
  })

  test('chưa đạt luật thì trả câu chung, chi tiết để checklist lo', () => {
    expect(validateNewPassword('password', 'Vui lòng nhập mật khẩu')).toBe(PASSWORD_INVALID_MESSAGE)
  })

  test('hợp lệ thì không có lỗi', () => {
    expect(validateNewPassword('Str0ngPass!', 'Vui lòng nhập mật khẩu')).toBeUndefined()
  })
})

describe('translatePasswordErrors', () => {
  /*
   * Nguyên văn message của backend, cả hai tiền tố: RegisterDto dùng nhãn
   * "Password", còn ResetPasswordDto và ChangePasswordDto dùng "New password".
   */
  test('dịch đủ mọi message của backend, giữ nguyên số lượng', () => {
    expect(
      translatePasswordErrors([
        'Password must contain at least one uppercase letter',
        'Password must contain at least one number',
        'Password must contain at least one special character',
      ]),
    ).toEqual([
      'Có ít nhất 1 chữ in hoa',
      'Có ít nhất 1 chữ số',
      'Có ít nhất 1 ký tự đặc biệt (! @ $ ...), khoảng trắng không tính',
    ])
  })

  test('nhận cả tiền tố "New password" của đặt lại và đổi mật khẩu', () => {
    expect(
      translatePasswordErrors(['New password must contain at least one uppercase letter']),
    ).toEqual(['Có ít nhất 1 chữ in hoa'])
  })

  test('hai mốc độ dài cùng gộp về một câu, không hiện trùng', () => {
    expect(
      translatePasswordErrors([
        'Password must be at least 8 characters',
        'Password must not exceed 72 characters',
      ]),
    ).toEqual([`Từ ${PASSWORD_MIN_LENGTH} đến ${PASSWORD_MAX_LENGTH} ký tự`])
  })

  test('message ô trống', () => {
    expect(translatePasswordErrors(['New password is required'])).toEqual([
      'Vui lòng nhập mật khẩu',
    ])
  })

  test('luật lạ vẫn báo được là ô này sai', () => {
    expect(translatePasswordErrors(['Password is too common'])).toEqual(['Mật khẩu không hợp lệ'])
  })
})
