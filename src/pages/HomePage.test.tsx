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

test('khách chưa đăng nhập được mời đăng ký ở đầu và cuối trang', () => {
  renderHome()

  const links = screen.getAllByRole('link', { name: 'Bắt đầu miễn phí' })
  expect(links).toHaveLength(2)
  for (const link of links) expect(link).toHaveAttribute('href', ROUTES.register)
})

test('người đã đăng nhập được đưa vào phòng phỏng vấn thay vì mời đăng ký', () => {
  renderHome(true)

  const links = screen.getAllByRole('link', { name: 'Vào luyện tập' })
  expect(links).toHaveLength(2)
  for (const link of links) expect(link).toHaveAttribute('href', ROUTES.interviews)
  expect(screen.queryByRole('link', { name: 'Bắt đầu miễn phí' })).not.toBeInTheDocument()
})

test('câu hỏi mẫu đi kèm dòng CV và yêu cầu công việc, đổi được lần lượt rồi quay vòng', () => {
  renderHome()
  const sample = screen.getByRole('region', { name: 'Ví dụ câu hỏi phỏng vấn' })
  const next = screen.getByRole('button', { name: 'Xem câu hỏi khác' })

  expect(sample).toHaveTextContent('Xây REST API bằng Node.js')
  expect(sample).toHaveTextContent('Biết tối ưu truy vấn cơ sở dữ liệu')
  expect(sample).toHaveTextContent('truy vấn nào chạy chậm nhất')

  fireEvent.click(next)
  expect(sample).toHaveTextContent('bất đồng')

  fireEvent.click(next)
  expect(sample).toHaveTextContent('sập lúc nửa đêm')

  fireEvent.click(next)
  expect(sample).toHaveTextContent('truy vấn nào chạy chậm nhất')
})

test('không hứa những thứ sản phẩm không làm', () => {
  const { container } = renderHome()

  expect(container).not.toHaveTextContent(/tức thì/i)
  expect(container).not.toHaveTextContent(/coding/i)
  expect(container).not.toHaveTextContent('Chọn vị trí ứng tuyển')
  expect(container).not.toHaveTextContent('Mỗi câu trả lời được chấm điểm')
})

test('nói trước về ghi hình và giám sát trước khi người dùng đăng ký', () => {
  renderHome()

  const notes = screen.getByRole('region', { name: 'Trước khi bắt đầu' })
  expect(notes).toHaveTextContent('được ghi hình')
  expect(notes).toHaveTextContent('rời tab')
  expect(notes).toHaveTextContent('camera')
})
