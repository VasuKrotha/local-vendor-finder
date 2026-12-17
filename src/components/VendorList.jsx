import { useEffect, useRef } from 'react'
import { formatDistance } from '../lib/geo.js'

export default function VendorList({ vendors, selectedId, onSelect, onOpen }) {
  const refs = useRef({})
  useEffect(() => {
    if (selectedId) refs.current[selectedId]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [selectedId])

  return (
    <ul className="vendor-list">
      {vendors.map((v) => (
        <li key={v.id} ref={(el) => (refs.current[v.id] = el)}>
          <button
            type="button"
            className={`vendor-card ${v.id === selectedId ? 'selected' : ''}`}
            onClick={() => {
              onSelect(v.id)
              onOpen(v.id)
            }}
          >
            <div className="card-head">
              <h3>{v.name || <em>Unnamed {v.type}</em>}</h3>
              <span className="distance">{formatDistance(v.distance)}</span>
            </div>
            <p className="type">{v.type}{v.cuisine ? ` · ${v.cuisine}` : ''}</p>
            <p className="address">{v.address || 'Address not listed'}</p>
            <div className="badges">
              {v.phone && <span className="badge">📞 Phone</span>}
              {v.website && <span className="badge">🌐 Website</span>}
              {v.openingHours && <span className="badge">🕒 Hours</span>}
            </div>
            <span className="details-link">View details →</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
