import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), // Tailwind v4 uses a Vite plugin instead of a config file
  ],
  resolve: {
    alias: {
      // "@/" maps to "src/" — required for ShadCN component imports
      '@': path.resolve(__dirname, './src'),
    },
  },
})
