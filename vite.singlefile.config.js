import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// 把整个 App 打包成一个自包含 HTML（JS/CSS 内联），
// 可直接用 file:// 在浏览器打开。无后端时解析步骤自动走内置示例数据。
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  build: {
    outDir: 'standalone',
    emptyOutDir: false
  }
})
