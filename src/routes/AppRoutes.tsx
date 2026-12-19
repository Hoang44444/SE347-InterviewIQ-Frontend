import { Route, Routes, ScrollRestoration } from 'react-router-dom'

import { AdminRoute } from './AdminRoute'
import { ProtectedRoute } from './ProtectedRoute'
import { ROUTES } from './paths'

import { AuthLayout } from '@/layouts/AuthLayout'
import { MainLayout } from '@/layouts/MainLayout'
import { DashboardPage } from '@/pages/DashboardPage'
import { DesignSystemPage } from '@/pages/DesignSystemPage'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { ProfilePage } from '@/pages/ProfilePage'
import { AdminLlmUsagePage } from '@/pages/admin/AdminLlmUsagePage'
import { AdminQuestionBankPage } from '@/pages/admin/AdminQuestionBankPage'
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage'
import { CvPage } from '@/pages/cv/CvPage'
import { HistoryDetailPage } from '@/pages/history/HistoryDetailPage'
import { HistoryPage } from '@/pages/history/HistoryPage'
import { QuestionBankPage } from '@/pages/questionBank/QuestionBankPage'
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage'
import { LoginPage } from '@/pages/auth/LoginPage'
import { RegisterPage } from '@/pages/auth/RegisterPage'
import { VerifyRegistrationPage } from '@/pages/auth/VerifyRegistrationPage'
import { CreateInterviewPage } from '@/pages/interview/CreateInterviewPage'
import { InterviewListPage } from '@/pages/interview/InterviewListPage'
import { InterviewRoomPage } from '@/pages/interview/InterviewRoomPage'
import { InterviewRoomDemoPage } from '@/pages/interview/InterviewRoomDemoPage'

export function AppRoutes() {
  return (
    <>
      {/*
       * Sang trang mới thì cuộn về đầu, bấm Back thì về đúng chỗ cũ. Thiếu cái này, trang mới
       * mở ở giữa chừng như trang trước và chân trang lọt vào màn hình rồi bị đẩy đi, nhìn giật.
       */}
      <ScrollRestoration />
      <Routes>
        {/* Trang công khai */}
        <Route element={<MainLayout />}>
          <Route path={ROUTES.home} element={<HomePage />} />
          {/* Bảng tra cứu design system, để mở cho cả team xem được */}
          <Route path={ROUTES.designSystem} element={<DesignSystemPage />} />
          {import.meta.env.DEV && (
            <Route path={ROUTES.devInterviewRoom} element={<InterviewRoomDemoPage />} />
          )}
        </Route>

        {/* Trang đăng nhập / đăng ký */}
        <Route element={<AuthLayout />}>
          <Route path={ROUTES.login} element={<LoginPage />} />
          <Route path={ROUTES.register} element={<RegisterPage />} />
          <Route path={ROUTES.registerVerify} element={<VerifyRegistrationPage />} />
          <Route path={ROUTES.forgotPassword} element={<ForgotPasswordPage />} />
        </Route>

        {/* Trang cần đăng nhập */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path={ROUTES.dashboard} element={<DashboardPage />} />
            <Route path={ROUTES.cvs} element={<CvPage />} />
            <Route path={ROUTES.interviews} element={<InterviewListPage />} />
            <Route path={ROUTES.interviewNew} element={<CreateInterviewPage />} />
            <Route path="/interviews/:id" element={<InterviewRoomPage />} />
            <Route path={ROUTES.history} element={<HistoryPage />} />
            <Route path="/history/:id" element={<HistoryDetailPage />} />
            <Route path={ROUTES.questionBank} element={<QuestionBankPage />} />
            <Route path={ROUTES.profile} element={<ProfilePage />} />
            {/* Trang quản trị: chỉ ADMIN, USER thấy trang 404 */}
            <Route element={<AdminRoute />}>
              <Route path={ROUTES.adminUsers} element={<AdminUsersPage />} />
              <Route path={ROUTES.adminLlmUsage} element={<AdminLlmUsagePage />} />
              <Route path={ROUTES.adminQuestionBank} element={<AdminQuestionBankPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}
