import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 前端开发服务器，/api 代理到本地 Node 后端
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8787',
        changeOrigin: true
      }
    }
  }
})
