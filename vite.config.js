import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Proxy local des images IIIF : Cloudflare de l'AIC bloque les requetes
// dont le Referer est localhost / 127.0.0.1. On reecrit le Referer côté proxy.
const iiifProxy = {
  '/iiif': {
    target: 'https://www.artic.edu',
    changeOrigin: true,
    headers: { Referer: 'https://www.artic.edu/' },
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { proxy: iiifProxy },
  preview: { proxy: iiifProxy },
})
