import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const blocklyMedia = path.join(here, 'node_modules', 'blockly', 'media')

const MIME = {
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.gif': 'image/gif',
  '.json': 'application/json',
}

// Blockly loads its zoom / trashcan sprites from a media folder at runtime.
// Serve the copies that ship inside the npm package instead of vendoring them.
function blocklyMediaPlugin() {
  return {
    name: 'blockly-media',
    configureServer(server) {
      server.middlewares.use('/blockly-media', (req, res, next) => {
        const rel = decodeURIComponent((req.url || '').split('?')[0]).replace(/^\/+/, '')
        const file = path.join(blocklyMedia, rel)
        if (!file.startsWith(blocklyMedia) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
          return next()
        }
        res.setHeader('Content-Type', MIME[path.extname(file)] || 'application/octet-stream')
        fs.createReadStream(file).pipe(res)
      })
    },
  }
}

// The preview proxy reaches the dev server through a rotating sandbox hostname.
const allowedHosts = []
if (process.env.BASE44_PREVIEW_MODE === '1') {
  if (process.env.BASE44_SANDBOX_HOST_DOMAIN) {
    allowedHosts.push(`.${process.env.BASE44_SANDBOX_HOST_DOMAIN}`)
  }
  if (process.env.BASE44_PUBLIC_HOST_SUFFIX) {
    allowedHosts.push(`3000-${process.env.BASE44_PUBLIC_HOST_SUFFIX}`)
  }
}

const previewHmr =
  process.env.BASE44_PREVIEW_MODE === '1' ? { clientPort: 443, protocol: 'wss' } : undefined

export default defineConfig({
  plugins: [react(), blocklyMediaPlugin()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    allowedHosts: allowedHosts.length ? allowedHosts : undefined,
    hmr: previewHmr,
    proxy: {
      '/api': {
        target: process.env.API_PROXY_TARGET || 'http://api:8000',
        changeOrigin: true,
      },
    },
  },
})
