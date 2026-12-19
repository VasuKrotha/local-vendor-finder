// Nominatim (OpenStreetMap geocoding) client.
// Usage policy: max 1 request/second, no heavy use, identify the app.
// https://operations.osmfoundation.org/policies/nominatim/
// Browsers send a Referer automatically, which satisfies the identification rule.

const BASE = import.meta.env.VITE_NOMINATIM_URL || 'https://nominatim.openstreetmap.org'

let lastRequest = 0
const cache = new Map()

async function throttle() {
  const wait = lastRequest + 1100 - Date.now()
  if (wait > 0) await new Promise((r) => setTimeout(r, wait))
  lastRequest = Date.now()
}

export async function searchPlaces(query, { signal } = {}) {
  const q = query.trim()
  if (q.length < 3) return []
  if (cache.has(q)) return cache.get(q)
  await throttle()
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
  const params = new URLSearchParams({ q, format: 'jsonv2', addressdetails: '1', limit: '6' })
  const res = await fetch(`${BASE}/search?${params}`, {
    signal,
    headers: { 'Accept-Language': navigator.language || 'en' },
  })
  if (!res.ok) throw new Error(`Location search failed (${res.status})`)
  const data = await res.json()
  const results = data.map((d) => ({
    id: `${d.osm_type}-${d.osm_id}`,
    label: d.display_name,
    lat: parseFloat(d.lat),
    lon: parseFloat(d.lon),
  }))
  cache.set(q, results)
  return results
}

export async function reverseGeocode(lat, lon, { signal } = {}) {
  await throttle()
  const params = new URLSearchParams({ lat, lon, format: 'jsonv2', zoom: '14' })
  const res = await fetch(`${BASE}/reverse?${params}`, { signal })
  if (!res.ok) return null
  const d = await res.json()
  return d.display_name || null
}
