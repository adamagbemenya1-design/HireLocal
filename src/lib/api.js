/* set VITE_API_URL only when the API lives on another origin;
   by default requests go to /api on the same origin (Vite proxies it in dev) */
const base = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

export async function api(path, opts = {}) {
  const res = await fetch(base + '/api' + path, {
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    ...opts
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Request failed')
  return data
}
