import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

const isVercel = Boolean(process.env.VERCEL);

// https://vitejs.dev/config/
export default defineConfig({
  base: isVercel ? '/contracts/' : '/',
  plugins: [react()],
  build: {
    outDir: isVercel ? 'dist/contracts' : 'dist',
  },
  server: {
    // Dedicated port so it can run alongside other apps
    port: 5175,
    proxy: {
      '/api': {
        // Backend for this project will run on 8100
        target: 'http://127.0.0.1:8100',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path, // Keep the /api prefix
      },
    },
  },
})
