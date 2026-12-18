import { useEffect, useRef, useState } from 'react'

/**
 * Báo một lần khi phần tử lọt vào màn hình, rồi thôi theo dõi. Dùng để hiệu
 * ứng xuất hiện chạy lúc người dùng cuộn tới chứ không chạy ngầm bên dưới.
 * Trình duyệt không có IntersectionObserver (jsdom) thì coi như đã thấy.
 */
export function useInView<T extends Element>(threshold = 0.25) {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const element = ref.current
    if (inView || !element) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [inView, threshold])

  return { ref, inView }
}
