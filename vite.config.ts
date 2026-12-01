import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'HAUVI',
        short_name: 'HAUVI',
        description: 'Haus · Verwaltung · Info',
        theme_color: '#A5143C',
        background_color: '#FFF5F7',
        display: 'standalone',
        start_url: '/',
        icons: [],
      },
    }),
  ],
})
