import { describe, it, expect, vi, afterEach } from 'vitest'
import { buildQuery, findVendors } from '../overpass.js'
import { directionsLinks, formatDistance, haversineMeters } from '../geo.js'

const category = { id: 'jewelry', label: 'Gold & Jewelry', tags: [['shop', 'jewelry'], ['shop', 'gold_buyer']] }
const center = { lat: 13.0827, lon: 80.2707 }

afterEach(() => vi.restoreAllMocks())

describe('buildQuery', () => {
  it('includes every tag with the radius and centre', () => {
    const q = buildQuery(category, center, 2000, 50)
    expect(q).toContain('nwr["shop"="jewelry"](around:2000,13.0827,80.2707);')
    expect(q).toContain('nwr["shop"="gold_buyer"](around:2000,13.0827,80.2707);')
    expect(q).toContain('out center tags 50;')
  })
})

describe('findVendors', () => {
  it('maps nodes and ways to vendors, using way centres', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({
      elements: [
        { type: 'node', id: 1, lat: 13.083, lon: 80.271, tags: { shop: 'jewelry', name: 'Golden Store', 'addr:housenumber': '12', 'addr:street': 'Main Rd', 'addr:city': 'Chennai', phone: '+91 1234', website: 'example.com' } },
        { type: 'way', id: 2, center: { lat: 13.09, lon: 80.28 }, tags: { shop: 'gold_buyer' } },
        { type: 'relation', id: 3, tags: { shop: 'jewelry' } },
      ],
    }), { status: 200 })))
    const res = await findVendors(category, center, 2000)
    expect(res).toHaveLength(2)
    expect(res[0]).toMatchObject({ id: 'node/1', name: 'Golden Store', address: '12 Main Rd, Chennai', phone: '+91 1234', website: 'example.com', type: 'jewelry' })
    expect(res[1]).toMatchObject({ id: 'way/2', name: null, type: 'gold buyer', lat: 13.09 })
    expect(res[0].distance).toBeGreaterThan(0)
  })

  it('falls back to the next mirror on 429 and reports a friendly error', async () => {
    const f = vi.fn(async () => new Response('busy', { status: 429 }))
    vi.stubGlobal('fetch', f)
    await expect(findVendors(category, { lat: 1, lon: 1 }, 1000)).rejects.toThrow(/busy/)
    expect(f).toHaveBeenCalledTimes(2)
  })
})

describe('geo helpers', () => {
  it('computes distance and formats it', () => {
    const d = haversineMeters({ lat: 0, lon: 0 }, { lat: 0, lon: 1 })
    expect(Math.round(d / 1000)).toBe(111)
    expect(formatDistance(850)).toBe('850 m')
    expect(formatDistance(2500)).toBe('2.5 km')
  })
  it('builds directions links', () => {
    const l = directionsLinks({ lat: 1, lon: 2 }, { lat: 3, lon: 4 })
    expect(l.osm).toContain('route=1,2;3,4')
    expect(l.google).toContain('destination=3,4')
  })
})
