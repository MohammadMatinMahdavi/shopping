import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';

const backend = 'http://127.0.0.1:5000';

const proxy = {
  '/api': { target: backend, changeOrigin: true },
  '/uploads': { target: backend, changeOrigin: true },
  '/admin': {
    target: backend,
    changeOrigin: true,
    configure(proxy) {
      // Flask-Admin answers failed Basic Auth with a browser challenge header.
      // Strip it so fetch() surfaces the 401 to our SPA instead of opening the
      // native browser login dialog (or hanging) on a wrong password.
      proxy.on('proxyRes', (proxyRes) => {
        if (proxyRes.statusCode === 401) delete proxyRes.headers['www-authenticate'];
      });
    },
  },
};

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    proxy,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
    strictPort: true,
    proxy,
  },
});
