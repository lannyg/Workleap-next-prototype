import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    watch: {
      usePolling: true,
    },
  },
  // Use a temp cache dir to avoid permission issues with mounted folders
  cacheDir: '/tmp/vite-cache-workleap',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
