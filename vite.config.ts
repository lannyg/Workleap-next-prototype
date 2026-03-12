import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(), // Tailwind v4 uses a Vite plugin instead of a config file
    viteSingleFile(),
  ],
  resolve: {
    alias: {
      // "@/" maps to "src/" — required for ShadCN component imports
      '@': path.resolve(__dirname, './src'),
    },
  },
})
