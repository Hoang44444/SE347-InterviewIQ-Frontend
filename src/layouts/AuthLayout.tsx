import { Outlet } from 'react-router-dom'

import { BrandLogo } from '@/components/brand/BrandLogo'
import { Card, Navbar } from '@/components/ui'
import { APP_NAME } from '@/constants'
import { ROUTES } from '@/routes/paths'

/**
 * Phòng đêm, giấy trắng (DESIGN.md, mục "Màn hình trong app"): nền và thanh điều hướng
 * là đêm, tờ form là giấy. Chữ không nằm trực tiếp trên nền đêm, nên mọi nội dung ở
 * trong tờ giấy. Nền chỉ có dải đêm, không có vùng sáng lớn như trang chủ.
 */
export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-brand-950 bg-linear-160 from-brand-800 to-brand-950 to-55%">
      {/* contents: chỉ để đổi màu cho thanh điều hướng, không tạo khung làm hỏng sticky. */}
      <div className="contents theme-night">
        <Navbar brand={<BrandLogo name={APP_NAME} />} brandTo={ROUTES.home} variant="glass" />
      </div>

      <main className="flex flex-1 items-center justify-center px-4 py-8">
        <Card
          padding="xl"
          className="w-full max-w-form animate-rise-in border-0 shadow-sheet stagger-1 max-sm:p-(--space-lg)"
        >
          <Outlet />
        </Card>
      </main>
    </div>
  )
}
