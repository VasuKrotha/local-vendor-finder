import { describe, it, expect } from 'vitest'
import { leadScore } from '../leads.js'
import { toCsv } from '../csv.js'
import { applyFilters, DEFAULT_FILTERS } from '../filters.js'
import { buildQuery } from '../overpass.js'

const base = { id: 'node/1', name: 'A', distance: 500 }

describe('leadScore', () => {
  it('ranks a reachable business with no website highest', () => {
    const hot = leadScore({ ...base, phone: '1', email: 'a@b.c' })
    const cold = leadScore({ ...base, website: 'x.com', brand: 'Chain', instagram: 'x', openingHours: 'Mo-Fr' })
    expect(hot).toBe(100)
    expect(cold).toBe(0)
  })
})

describe('applyFilters', () => {
  const vendors = [
    { ...base, id: 'a', website: 'x.com', phone: '1', leadScore: 40 },
    { ...base, id: 'b', phone: '1', leadScore: 80 },
    { ...base, id: 'c', name: null, leadScore: 50 },
    { ...base, id: 'd', brand: 'Big', leadScore: 20, distance: 3000 },
  ]
  const run = (f, saved = new Set()) => applyFilters(vendors, { ...DEFAULT_FILTERS, ...f }, saved).map((v) => v.id)

  it('hides unnamed by default', () => expect(run({})).toEqual(['a', 'b', 'd']))
  it('filters missing website + has phone', () => expect(run({ website: 'no', phone: 'yes' })).toEqual(['b']))
  it('filters independents, min score and distance', () => {
    expect(run({ chain: 'independent' })).toEqual(['a', 'b'])
    expect(run({ minScore: 50 })).toEqual(['b'])
    expect(run({ maxDistance: 1000 })).toEqual(['a', 'b'])
  })
  it('hides saved leads', () => expect(run({ hideSaved: true }, new Set(['a']))).toEqual(['b', 'd']))
})

describe('toCsv', () => {
  it('escapes quotes, commas and formulas but keeps phone numbers', () => {
    const csv = toCsv([{ name: 'Joe, "Gold"', phone: '+91 98765 43210', notes: '=HYPERLINK("x")', distance: 1234 }])
    const row = csv.split('\r\n')[1]
    expect(row).toContain('"Joe, ""Gold"""')
    expect(row).toContain(',+91 98765 43210,')
    expect(row).toContain(`"'=HYPERLINK(""x"")"`)
    expect(row).toContain(',1.23,')
  })
})

describe('buildQuery with several categories', () => {
  it('merges and de-duplicates tags', () => {
    const q = buildQuery(
      [{ tags: [['shop', 'jewelry']] }, { tags: [['shop', 'jewelry'], ['amenity', 'cafe']] }],
      { lat: 1, lon: 2 }, 1000, 10,
    )
    expect(q.match(/shop"="jewelry/g)).toHaveLength(1)
    expect(q).toContain('amenity"="cafe')
  })
})
