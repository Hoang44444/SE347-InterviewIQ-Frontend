import { Outlet } from 'react-router-dom'

import { BrandLogo } from '@/components/brand/BrandLogo'
import { Card, StudioBackdrop, TransitionLink } from '@/components/ui'
import { APP_NAME } from '@/constants'
import { ROUTES } from '@/routes/paths'

export function AuthLayout() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <StudioBackdrop light="soft" />
      <div className="w-full max-w-form">
        <TransitionLink
          to={ROUTES.home}
          className="mx-auto mb-6 flex min-h-11 w-fit items-center rounded-control focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600"
        >
          <BrandLogo name={APP_NAME} />
        </TransitionLink>
        <Card padding="xl" className="animate-rise-in rounded-panel stagger-1">
          <Outlet />
        </Card>
      </div>
    </div>
  )
}
