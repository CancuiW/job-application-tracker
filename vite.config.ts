import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
    },
    environment: 'jsdom',
    //  意思是：每次 Vitest 开始运行测试之前，先执行 setupTests.ts。
    setupFiles: ['./src/setupTests.ts'],
  },
})
