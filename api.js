/**
 * JUARA KELAS API client V1.0.1
 * Browser hanya menghubungi origin frontend sendiri (/api/proxy).
 * Proxy server meneruskan request ke Google Apps Script agar browser tidak
 * terkena masalah CORS/pengalihan ContentService.
 */
export async function api(action, payload = {}) {
  const response = await fetch('/api/proxy', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, ...payload })
  })

  const raw = await response.text()
  let result
  try {
    result = JSON.parse(raw)
  } catch {
    const preview = raw.replace(/\s+/g, ' ').slice(0, 240)
    throw new Error(`Respons backend bukan JSON (HTTP ${response.status}). ${preview || 'Respons kosong.'}`)
  }

  if (!response.ok) {
    throw new Error(result.message || `HTTP Error ${response.status}`)
  }
  if (!result.success) {
    throw new Error(result.message || 'Permintaan ke server gagal.')
  }
  return result
}
