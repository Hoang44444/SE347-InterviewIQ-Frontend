import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, test } from 'vitest'

import { HomePage } from './HomePage'

import { AuthContext, type AuthContextValue } from '@/contexts/auth-context'
import { ROUTES } from '@/routes/paths'

function renderHome(isAuthenticated = false) {
  return render(
    <AuthContext.Provider value={{ isAuthenticated } as AuthContextValue}>
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

test('khách chưa đăng nhập được mời đăng ký', () => {
  renderHome()

  const link = screen.getByRole('link', { name: 'Thử với CV của bạn' })
  expect(link).toHaveAttribute('href', ROUTES.register)
})

test('người đã đăng nhập được đưa vào phòng phỏng vấn thay vì mời đăng ký', () => {
  renderHome(true)

  const link = screen.getByRole('link', { name: 'Vào luyện tập' })
  expect(link).toHaveAttribute('href', ROUTES.interviews)
  expect(screen.queryByRole('link', { name: 'Thử với CV của bạn' })).not.toBeInTheDocument()
})

test('mỗi dòng CV mẫu đi kèm một câu hỏi, đổi được lần lượt rồi quay vòng', () => {
  renderHome()
  const sample = screen.getByRole('region', { name: 'Ví dụ câu hỏi phỏng vấn' })
  const next = screen.getByRole('button', { name: 'Dòng tiếp theo' })

  expect(sample).toHaveTextContent('Xây REST API bằng Node.js')
  expect(sample).toHaveTextContent('Kỹ thuật · ví dụ · 1/5')
  expect(sample).toHaveTextContent('truy vấn nào chạy chậm')

  fireEvent.click(next)
  expect(sample).toHaveTextContent('2/5')
  expect(sample).toHaveTextContent('Vì sao bạn chọn JWT')

  for (let step = 0; step < 3; step++) fireEvent.click(next)
  expect(sample).toHaveTextContent('Tình huống · ví dụ · 5/5')
  expect(sample).toHaveTextContent('sập lúc nửa đêm')

  fireEvent.click(next)
  expect(sample).toHaveTextContent('Kỹ thuật · ví dụ · 1/5')
})

test('bản phóng to của tờ CV bị giấu khỏi trình đọc màn hình để CV không đọc hai lần', () => {
  renderHome()

  const sample = screen.getByRole('region', { name: 'Ví dụ câu hỏi phỏng vấn' })
  expect(sample.querySelectorAll('.cv-sheet')).toHaveLength(2)
  expect(sample.querySelector('.cv-sheet-lit')).toHaveAttribute('aria-hidden', 'true')
})

test('không hứa những thứ sản phẩm không làm', () => {
  const { container } = renderHome()

  expect(container).not.toHaveTextContent(/tức thì/i)
  expect(container).not.toHaveTextContent(/coding/i)
  expect(container).not.toHaveTextContent(/miễn phí/i)
  expect(container).not.toHaveTextContent('Chọn vị trí ứng tuyển')
  expect(container).not.toHaveTextContent('Mỗi câu trả lời được chấm điểm')
})

test('nói trước về ghi hình, giám sát và những thứ cần có ngay trên trang', () => {
  const { container } = renderHome()

  expect(container).toHaveTextContent('ghi hình và giám sát')
  expect(container).toHaveTextContent('CV dạng PDF, camera và micro')
  expect(container).toHaveTextContent('3 đến 10 câu')
  expect(container).toHaveTextContent('mô tả công việc nếu bạn thêm')
})
