/** Vercel Serverless Function: same-origin proxy to Google Apps Script. */
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ success: false, message: 'Method tidak diizinkan.' })
  }

  const targetUrl = process.env.GAS_WEB_APP_URL || process.env.VITE_API_URL
  if (!targetUrl || !/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(targetUrl)) {
    return res.status(500).json({
      success: false,
      message: 'URL Google Apps Script belum dikonfigurasi di environment Vercel (GAS_WEB_APP_URL atau VITE_API_URL).'
    })
  }

  try {
    const payload = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {})
    const upstream = await fetch(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: payload,
      redirect: 'follow'
    })
    const raw = await upstream.text()
    let data
    try {
      data = JSON.parse(raw)
    } catch {
      return res.status(502).json({
        success: false,
        message: `Google Apps Script mengirim respons bukan JSON (HTTP ${upstream.status}).`,
        detail: raw.replace(/\s+/g, ' ').slice(0, 300)
      })
    }
    return res.status(upstream.ok ? 200 : upstream.status).json(data)
  } catch (error) {
    return res.status(502).json({
      success: false,
      message: `Proxy tidak dapat menghubungi Google Apps Script: ${error.message}`
    })
  }
}
