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

function stepButton(name: string) {
  return screen.getByRole('button', { name: new RegExp(name) })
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

test('năm bước xếp theo thứ tự, mở sẵn bước đầu và chỉ một bước mở một lúc', () => {
  renderHome()

  const steps = screen
    .getAllByRole('button', { expanded: false })
    .concat(screen.getAllByRole('button', { expanded: true }))
  expect(steps).toHaveLength(5)
  expect(stepButton('Tải CV lên')).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getAllByRole('button', { expanded: true })).toHaveLength(1)
})

test('rê chuột, chạm hoặc Tab tới bước nào thì bước đó mở', () => {
  renderHome()

  fireEvent.mouseEnter(stepButton('Trả lời trước camera'))
  expect(stepButton('Trả lời trước camera')).toHaveAttribute('aria-expanded', 'true')
  expect(stepButton('Tải CV lên')).toHaveAttribute('aria-expanded', 'false')

  fireEvent.click(stepButton('Điểm và nhận xét'))
  expect(stepButton('Điểm và nhận xét')).toHaveAttribute('aria-expanded', 'true')

  fireEvent.focus(stepButton('Theo dõi tiến bộ'))
  expect(stepButton('Theo dõi tiến bộ')).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getAllByRole('button', { expanded: true })).toHaveLength(1)
})

test('bước đang mở có lời giải thích, bước đóng chỉ có tiêu đề', () => {
  renderHome()

  expect(stepButton('Tải CV lên')).toHaveTextContent('Gửi CV dạng PDF')
  expect(stepButton('Nhận câu hỏi')).not.toHaveTextContent('mô tả công việc')

  fireEvent.click(stepButton('Nhận câu hỏi'))
  expect(stepButton('Nhận câu hỏi')).toHaveTextContent('3 đến 10 câu')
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
