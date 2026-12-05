import { resolve } from 'node:path';
import { defineConfig, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// The backend API (cd backend && npm run dev:api). Set API_ORIGIN when it runs on another port.
const API = process.env.API_ORIGIN || 'http://127.0.0.1:8080';

// The CMS lives at /admin. Vite maps /admin/ to admin/index.html by itself, but not /admin without the slash.
const toAdmin: Connect.NextHandleFunction = (req, _res, next) => {
  if (req.url === '/admin' || req.url?.startsWith('/admin?')) req.url = `/admin/${req.url.slice(6)}`;
  next();
};
const adminEntry = (): Plugin => ({
  name: 'admin-entry',
  configureServer: (server) => void server.middlewares.use(toAdmin),
  configurePreviewServer: (server) => void server.middlewares.use(toAdmin),
});

const proxy = { '/api': API, '/uploads': API };

export default defineConfig({
  plugins: [react(), adminEntry()],
  input: {
    site: resolve(import.meta.dirname, 'index.html'),
    admin: resolve(import.meta.dirname, 'admin/index.html'),
  },
  server: { host: '127.0.0.1', port: 5173, strictPort: true, proxy },
  preview: { host: '127.0.0.1', port: 4173, proxy },
});
