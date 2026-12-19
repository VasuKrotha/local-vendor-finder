import { useEffect, useRef } from 'react'
import { formatDistance } from '../lib/geo.js'

export function ScoreBadge({ score }) {
  const tone = score >= 70 ? 'hot' : score >= 40 ? 'warm' : 'cold'
  return <span className={`score ${tone}`} title="Lead score">{score}</span>
}

export default function VendorList({ vendors, selectedId, onSelect, onOpen, savedIds, onSave }) {
  const refs = useRef({})
  useEffect(() => {
    if (selectedId) refs.current[selectedId]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [selectedId])

  return (
    <ul className="vendor-list">
      {vendors.map((v) => {
        const saved = savedIds.has(v.id)
        return (
          <li key={v.id} ref={(el) => (refs.current[v.id] = el)} className="vendor-item">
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
                <ScoreBadge score={v.leadScore} />
              </div>
              <p className="type">
                {v.type}
                {v.cuisine ? ` · ${v.cuisine}` : ''} · <span className="distance">{formatDistance(v.distance)}</span>
              </p>
              <p className="address">{v.address || 'Address not listed'}</p>
              <div className="badges">
                <span className={`badge ${v.phone ? 'yes' : 'no'}`}>📞 {v.phone ? 'Phone' : 'No phone'}</span>
                <span className={`badge ${v.email ? 'yes' : 'no'}`}>✉️ {v.email ? 'Email' : 'No email'}</span>
                <span className={`badge ${v.website ? 'yes' : 'no'}`}>🌐 {v.website ? 'Website' : 'No website'}</span>
                {v.brand && <span className="badge">🏷️ Chain</span>}
              </div>
            </button>
            <button
              type="button"
              className={`save-btn ${saved ? 'saved' : ''}`}
              onClick={() => onSave(v)}
              disabled={saved}
              aria-label={saved ? 'Saved as lead' : 'Save as lead'}
              title={saved ? 'Saved as lead' : 'Save as lead'}
            >
              {saved ? '★' : '☆'}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
