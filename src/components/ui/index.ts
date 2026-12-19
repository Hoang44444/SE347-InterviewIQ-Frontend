/**
 * Cửa ngõ duy nhất của design system.
 *
 *   import { Button, Modal, PageHeader } from '@/components/ui'
 *
 * Không import thẳng vào từng file để sau này đổi cấu trúc bên trong
 * mà không phải sửa hàng loạt chỗ gọi.
 */
export { Avatar, type AvatarProps } from './Avatar'
export { Badge, type BadgeProps } from './Badge'
export { Button, type ButtonProps } from './Button'
export { buttonClass, type ButtonSize, type ButtonVariant } from './button-styles'
export { Card, type CardProps } from './Card'
export { Container, type ContainerProps } from './Container'
export { DeleteConfirmDialog, type DeleteConfirmDialogProps } from './DeleteConfirmDialog'
export { EmptyState, type EmptyStateProps } from './EmptyState'
export { Field, type FieldProps } from './Field'
export {
  Footer,
  type FooterLink,
  type FooterProps,
  type FooterSection,
  type FooterSocialLink,
} from './Footer'
export { Input, type InputProps } from './Input'
export { Modal, type ModalProps } from './Modal'
export { Navbar, type NavItem, type NavbarProps } from './Navbar'
export { PageHeader, type PageHeaderProps } from './PageHeader'
export { PasswordInput, type PasswordInputProps } from './PasswordInput'
export { Segmented, type SegmentedOption, type SegmentedProps } from './Segmented'
export { Select, type SelectOption, type SelectProps } from './Select'
export { Skeleton, type SkeletonProps } from './Skeleton'
export { Spinner, type SpinnerProps } from './Spinner'
export { Stack, type StackProps } from './Stack'
export { StudioBackdrop, type StudioBackdropProps, type StudioLight } from './StudioBackdrop'
export { Tabs, type TabItem, type TabsProps } from './Tabs'
export { tabPanelProps } from './tab-panel'
export { Textarea, type TextareaProps } from './Textarea'
export { ToastViewport, type ToastViewportProps } from './Toast'
export { TransitionLink, type TransitionLinkProps } from './TransitionLink'
