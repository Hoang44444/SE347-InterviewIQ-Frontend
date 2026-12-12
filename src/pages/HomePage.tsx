import { LensHero } from '@/components/home/LensHero'
import { TransitionLink } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { ROUTES } from '@/routes/paths'

/** Hành động chính của trang: khách thì đăng ký, người đã đăng nhập thì vào tập luôn. */
function StartLink() {
  const { isAuthenticated } = useAuth()

  return (
    <TransitionLink
      to={isAuthenticated ? ROUTES.interviews : ROUTES.register}
      className="group inline-flex min-h-14 max-lg:[@media(max-height:740px)]:min-h-12 items-center gap-2 rounded-full bg-note-yellow px-8 text-lg font-bold text-brand-950 shadow-popover transition duration-200 ease-out-soft hover:bg-white hover:shadow-modal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.97]"
    >
      {isAuthenticated ? 'Vào luyện tập' : 'Thử với CV của bạn'}
      <svg
        aria-hidden
        viewBox="0 0 20 20"
        className="size-5 fill-none stroke-current transition-transform duration-200 ease-out-soft group-hover:translate-x-1 [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.5]"
      >
        <path d="M4 10h12M11 5l5 5-5 5" />
      </svg>
    </TransitionLink>
  )
}

export function HomePage() {
  useDocumentTitle('Trang chủ')

  return <LensHero action={<StartLink />} />
}
