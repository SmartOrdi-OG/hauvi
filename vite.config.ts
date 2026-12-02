import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // Icons aus public/icon-source.svg (siehe pwa-assets.config.ts), Manifest-Icons + <link>-Tags werden automatisch gesetzt
      pwaAssets: { config: true, overrideManifestIcons: true },
      manifest: {
        name: 'HAUVI',
        short_name: 'HAUVI',
        description: 'Haus · Verwaltung · Info',
        theme_color: '#4338CA',
        background_color: '#F8FAFF',
        display: 'standalone',
        start_url: '/',
        lang: 'de',
      },
    }),
  ],
})
