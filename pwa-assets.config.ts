import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config'

// PNG-Icons (PWA, maskable, Apple) werden beim Build aus public/icon-source.svg erzeugt – keine Binärdateien im Repo.
const bg = { background: '#4338CA' }
export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, resizeOptions: bg },
    apple: { ...minimal2023Preset.apple, resizeOptions: bg },
  },
  images: ['public/icon-source.svg'],
})
