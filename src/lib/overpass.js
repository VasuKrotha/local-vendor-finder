// Overpass API client for finding vendors near a point.
// Public instances are shared and can be slow or rate limited (HTTP 429/504),
// so we try a couple of mirrors and cache recent responses.
// https://wiki.openstreetmap.org/wiki/Overpass_API

import { haversineMeters } from './geo.js'

const ENDPOINTS = (
  import.meta.env.VITE_OVERPASS_URLS ||
  'https://overpass-api.de/api/interpreter,https://overpass.kumi.systems/api/interpreter'
)
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

const TIMEOUT_MS = 30000
const cache = new Map()

// `categories` is one category or a list of them; their tags are combined.
export function buildQuery(categories, center, radius, limit) {
  const list = Array.isArray(categories) ? categories : [categories]
  const around = `(around:${radius},${center.lat},${center.lon})`
  const seen = new Set()
  const parts = list
    .flatMap((c) => c.tags)
    .filter(([k, v]) => !seen.has(`${k}=${v}`) && seen.add(`${k}=${v}`))
    .map(([k, v]) => `  nwr["${k}"="${v}"]${around};`)
    .join('\n')
  return `[out:json][timeout:25];\n(\n${parts}\n);\nout center tags ${limit};`
}

function formatAddress(t) {
  const street = [t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' ')
  const city = [t['addr:postcode'], t['addr:city'] || t['addr:suburb']].filter(Boolean).join(' ')
  const full = t['addr:full']
  return full || [street, city].filter(Boolean).join(', ') || null
}

function toVendor(el, categories, center) {
  const t = el.tags || {}
  const lat = el.lat ?? el.center?.lat
  const lon = el.lon ?? el.center?.lon
  if (lat == null || lon == null) return null
  let category = categories[0]
  let matched = null
  for (const c of categories) {
    matched = c.tags.find(([k, v]) => t[k] === v)
    if (matched) {
      category = c
      break
    }
  }
  return {
    id: `${el.type}/${el.id}`,
    osmUrl: `https://www.openstreetmap.org/${el.type}/${el.id}`,
    name: t.name || t.brand || t.operator || null,
    type: matched ? matched[1].replace(/_/g, ' ') : category.label,
    categoryId: category.id,
    categoryLabel: category.label,
    address: formatAddress(t),
    lat,
    lon,
    phone: t.phone || t['contact:phone'] || null,
    website: t.website || t['contact:website'] || null,
    email: t.email || t['contact:email'] || null,
    openingHours: t.opening_hours || null,
    cuisine: t.cuisine ? t.cuisine.replace(/;/g, ', ').replace(/_/g, ' ') : null,
    brand: t.brand || null,
    wheelchair: t.wheelchair || null,
    instagram: t['contact:instagram'] || null,
    facebook: t['contact:facebook'] || null,
    whatsapp: t['contact:whatsapp'] || null,
    city: t['addr:city'] || null,
    postcode: t['addr:postcode'] || null,
    distance: haversineMeters(center, { lat, lon }),
  }
}

async function fetchWithTimeout(url, body, signal) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(new DOMException('Timeout', 'TimeoutError')), TIMEOUT_MS)
  const onAbort = () => ctrl.abort(signal.reason)
  signal?.addEventListener('abort', onAbort)
  try {
    return await fetch(url, {
      method: 'POST',
      body: new URLSearchParams({ data: body }),
      signal: ctrl.signal,
    })
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', onAbort)
  }
}

export async function findVendors(categories, center, radius, { signal, limit = 200 } = {}) {
  const list = Array.isArray(categories) ? categories : [categories]
  const query = buildQuery(list, center, radius, limit)
  const key = query
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < 5 * 60 * 1000) return hit.data

  let lastError
  for (const url of ENDPOINTS) {
    try {
      const res = await fetchWithTimeout(url, query, signal)
      if (res.status === 429) {
        lastError = new Error('The map data server is busy (rate limited). Please wait a moment and try again.')
        continue
      }
      if (res.status === 504 || res.status === 503) {
        lastError = new Error('The map data server timed out. Try a smaller radius or try again shortly.')
        continue
      }
      if (!res.ok) {
        lastError = new Error(`Vendor search failed (${res.status}).`)
        continue
      }
      const json = await res.json()
      const data = (json.elements || [])
        .map((el) => toVendor(el, list, center))
        .filter(Boolean)
      cache.set(key, { at: Date.now(), data })
      return data
    } catch (err) {
      if (signal?.aborted) throw err
      lastError =
        err?.name === 'TimeoutError' || err?.name === 'AbortError'
          ? new Error('The vendor search took too long. Try a smaller radius or try again.')
          : new Error('Could not reach the map data server. Check your connection and try again.')
    }
  }
  throw lastError
}
