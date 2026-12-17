import { ArrowRightIcon } from './icons'

import { Button, type ButtonProps } from '@/components/ui'
import { cn } from '@/utils/cn'

export type AuthSubmitButtonProps = Omit<
  ButtonProps,
  'type' | 'variant' | 'size' | 'fullWidth' | 'rightIcon'
>

/**
 * Nút gửi form ở các màn xác thực: nút vàng `accent`, mũi tên chỉ bước kế tiếp.
 * Mỗi bước chỉ có một nút này, vì vàng là màu của hành động chính.
 */
export function AuthSubmitButton({ className, ...rest }: AuthSubmitButtonProps) {
  return (
    <Button
      type="submit"
      variant="accent"
      size="lg"
      fullWidth
      rightIcon={<ArrowRightIcon />}
      className={cn('group', className)}
      {...rest}
    />
  )
}
