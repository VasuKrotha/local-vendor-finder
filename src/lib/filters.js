export const DEFAULT_FILTERS = {
  text: '',
  website: 'any', // any | yes | no
  phone: 'any',
  email: 'any',
  social: 'any',
  hours: 'any',
  chain: 'any', // any | independent | chain
  namedOnly: true,
  minScore: 0,
  maxDistance: null, // metres, null = whole radius
  hideSaved: false,
}

export function applyFilters(vendors, f, savedIds) {
  const q = f.text.trim().toLowerCase()
  const tri = (mode, has) => mode === 'any' || (mode === 'yes' ? has : !has)
  return vendors.filter(
    (v) =>
      (!f.namedOnly || v.name) &&
      tri(f.website, !!v.website) &&
      tri(f.phone, !!v.phone) &&
      tri(f.email, !!v.email) &&
      tri(f.social, !!(v.instagram || v.facebook)) &&
      tri(f.hours, !!v.openingHours) &&
      (f.chain === 'any' || (f.chain === 'chain' ? !!v.brand : !v.brand)) &&
      v.leadScore >= f.minScore &&
      (f.maxDistance == null || v.distance <= f.maxDistance) &&
      (!f.hideSaved || !savedIds.has(v.id)) &&
      (!q || [v.name, v.address, v.type, v.cuisine, v.brand].some((x) => x?.toLowerCase().includes(q))),
  )
}

export function activeFilterCount(f) {
  return Object.keys(DEFAULT_FILTERS).filter((k) => f[k] !== DEFAULT_FILTERS[k]).length
}
