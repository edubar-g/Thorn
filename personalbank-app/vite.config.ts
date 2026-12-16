import basicSsl from '@vitejs/plugin-basic-ssl'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
    ...(mode === 'android'
      ? []
      : [
          basicSsl(),
          VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['pwa-icon.svg'],
            manifest: {
              name: 'Thorn',
              short_name: 'Thorn',
              description:
                'Dashboard personal de control de cuentas y gastos mensuales',
              theme_color: '#f8fafc',
              background_color: '#f8fafc',
              display: 'standalone',
              orientation: 'portrait-primary',
              start_url: '/',
              lang: 'es',
              icons: [
                {
                  src: '/pwa-icon.svg',
                  sizes: 'any',
                  type: 'image/svg+xml',
                  purpose: 'any maskable',
                },
              ],
            },
          }),
        ]),
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
}))
