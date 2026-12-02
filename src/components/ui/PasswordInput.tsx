import { useState } from 'react'

import { Input, type InputProps } from './Input'

export type PasswordInputProps = Omit<InputProps, 'type' | 'endAdornment'>

/** Ô mật khẩu có nút hiện/ẩn, để người dùng kiểm tra lại thứ vừa gõ trước khi gửi. */
export function PasswordInput(props: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <Input
      {...props}
      type={isVisible ? 'text' : 'password'}
      endAdornment={
        <button
          type="button"
          onClick={() => setIsVisible((visible) => !visible)}
          aria-pressed={isVisible}
          aria-label={isVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          className="grid size-10 place-items-center rounded-control text-content-subtle transition hover:text-content focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-600"
        >
          <svg
            aria-hidden
            viewBox="0 0 20 20"
            className="size-5 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.5]"
          >
            <path d="M1.5 10S4.5 4.5 10 4.5 18.5 10 18.5 10 15.5 15.5 10 15.5 1.5 10 1.5 10Z" />
            <circle cx="10" cy="10" r="2.5" />
            {isVisible && <path d="M3 3l14 14" />}
          </svg>
        </button>
      }
    />
  )
}
