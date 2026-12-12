import { fileURLToPath, URL } from 'node:url'

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    // Test dựng cả phòng phỏng vấn mất vài giây khi chạy song song trên máy bận, quá mức
    // mặc định 5s. Test treo thật vẫn bị dừng, chỉ là muộn hơn.
    testTimeout: 20_000,
    clearMocks: true,
    restoreMocks: true,
  },
})
