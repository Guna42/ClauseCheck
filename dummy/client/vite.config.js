import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const isVercel = Boolean(process.env.VERCEL);

// https://vitejs.dev/config/
export default defineConfig({
  base: isVercel ? '/library/' : '/',
  plugins: [react()],
  build: {
    outDir: isVercel ? 'dist/library' : 'dist',
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  }
})
