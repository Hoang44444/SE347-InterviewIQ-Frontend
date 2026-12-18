import { Button, type ButtonProps } from '@/components/ui'

export type AuthSubmitButtonProps = Omit<ButtonProps, 'type' | 'variant' | 'fullWidth'>

/** Nút gửi form ở các màn xác thực: nút chính, trải hết bề ngang form. */
export function AuthSubmitButton(props: AuthSubmitButtonProps) {
  return <Button type="submit" fullWidth {...props} />
}
