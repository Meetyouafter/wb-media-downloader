import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Карточка закрыта WAF и не отдаёт CORS-заголовков, поэтому ходим через прокси.
      // Медиа (basket-*, videonme-*) и upstreams отдаются с `Access-Control-Allow-Origin: *`
      // и запрашиваются напрямую — проксировать их не нужно.
      '/wb-internal': {
        target: 'https://www.wildberries.ru',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/wb-internal/, '/__internal'),
        headers: {
          Referer: 'https://www.wildberries.ru/',
          Origin: 'https://www.wildberries.ru',
        },
      },
    },
  },
  resolve: {
    alias: {
      '@app': fileURLToPath(new URL('./src/app', import.meta.url)),
      '@pages': fileURLToPath(new URL('./src/pages', import.meta.url)),
      '@widgets': fileURLToPath(new URL('./src/widgets', import.meta.url)),
      '@features': fileURLToPath(new URL('./src/features', import.meta.url)),
      '@entities': fileURLToPath(new URL('./src/entities', import.meta.url)),
      '@shared': fileURLToPath(new URL('./src/shared', import.meta.url)),
    },
  },
})
