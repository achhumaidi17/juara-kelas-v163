import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

function localGasProxy(targetUrl) {
  return {
    name: 'juara-kelas-local-gas-proxy',
    configureServer(server) {
      server.middlewares.use('/api/proxy', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify({ success: false, message: 'Method tidak diizinkan.' }))
          return
        }
        if (!targetUrl) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify({ success: false, message: 'VITE_API_URL belum diatur pada file .env.' }))
          return
        }
        try {
          let body = ''
          for await (const chunk of req) body += chunk
          const upstream = await fetch(targetUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body,
            redirect: 'follow'
          })
          const text = await upstream.text()
          res.statusCode = upstream.status
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.setHeader('Cache-Control', 'no-store')
          res.end(text)
        } catch (error) {
          res.statusCode = 502
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify({ success: false, message: `Proxy gagal menghubungi Google Apps Script: ${error.message}` }))
        }
      })
    }
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), localGasProxy(env.VITE_API_URL)],
    server: { host: '0.0.0.0' }
  }
})
