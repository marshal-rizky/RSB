import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  // Root-relative: news pages live at /berita/<id>, two levels deep, where ./assets would resolve wrongly.
  base: '/',
  plugins: [
    react(),
    tailwindcss(),
  ],
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        admin: 'admin.html',
      },
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    // Local API (npm run dev:api, stands in for Vercel Functions)
    proxy: {
      '/api': 'http://127.0.0.1:8080',
    },
    watch: {
      ignored: [
        '**/assets/**',
        '**/dist/**',
        '**/deploy/**',
        '**/.data/**',
        '**/__rzi_*',
        '**/*.rar',
        '**/*.zip',
        '**/*.jfif',
        '**/*.jpeg',
        '**/*.jpg',
        '**/*.png',
        '**/*.webp',
      ],
    },
  },
})
