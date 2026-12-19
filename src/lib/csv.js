const COLUMNS = [
  ['name', 'Name'],
  ['categoryLabel', 'Category'],
  ['type', 'Type'],
  ['leadScore', 'Lead score'],
  ['phone', 'Phone'],
  ['email', 'Email'],
  ['website', 'Website'],
  ['instagram', 'Instagram'],
  ['facebook', 'Facebook'],
  ['whatsapp', 'WhatsApp'],
  ['address', 'Address'],
  ['city', 'City'],
  ['postcode', 'Postcode'],
  ['openingHours', 'Opening hours'],
  ['brand', 'Brand'],
  ['distanceKm', 'Distance (km)'],
  ['lat', 'Latitude'],
  ['lon', 'Longitude'],
  ['status', 'Status'],
  ['notes', 'Notes'],
  ['searchArea', 'Search area'],
  ['savedAt', 'Saved at'],
  ['osmUrl', 'OpenStreetMap link'],
]

function cell(v) {
  if (v == null) return ''
  let s = String(v)
  // Neutralise spreadsheet formula injection.
  // Phone numbers like "+91 98765 43210" are left as they are.
  if (/^[=+\-@\t\r]/.test(s) && !/^\+?[\d\s()./-]+$/.test(s)) s = `'${s}`
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function toCsv(rows) {
  const header = COLUMNS.map(([, h]) => h).join(',')
  const body = rows.map((r) => {
    const row = { ...r, distanceKm: r.distance != null ? (r.distance / 1000).toFixed(2) : '' }
    return COLUMNS.map(([k]) => cell(row[k])).join(',')
  })
  return [header, ...body].join('\r\n')
}

export function downloadCsv(rows, filename) {
  // BOM so Excel opens UTF-8 names correctly.
  const blob = new Blob(['\ufeff' + toCsv(rows)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
