// Distance and formatting helpers.

export function haversineMeters(a, b) {
  const R = 6371000
  const toRad = (d) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLon = toRad(b.lon - a.lon)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export function formatDistance(m) {
  if (m == null) return ''
  return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`
}

export function directionsLinks(from, to) {
  const dest = `${to.lat},${to.lon}`
  const osm = from
    ? `https://www.openstreetmap.org/directions?route=${from.lat},${from.lon};${dest}`
    : `https://www.openstreetmap.org/?mlat=${to.lat}&mlon=${to.lon}#map=18/${dest.replace(',', '/')}`
  const google = `https://www.google.com/maps/dir/?api=1&destination=${dest}${
    from ? `&origin=${from.lat},${from.lon}` : ''
  }`
  return { osm, google }
}
