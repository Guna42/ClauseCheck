import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const isVercel = Boolean(process.env.VERCEL);

export default defineConfig({
  base: isVercel ? '/courtroom/' : '/',
  plugins: [react()],
  build: {
    outDir: isVercel ? 'dist/courtroom' : 'dist',
  },
  server: {
    // Dedicated port for the courtroom simulation frontend
    port: 5173
  }
})
