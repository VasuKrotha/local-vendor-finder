import { useMemo, useState } from 'react'
import { LEAD_STATUSES } from '../config/categories.js'
import { downloadCsv } from '../lib/csv.js'
import { ScoreBadge } from './VendorList.jsx'

export default function SavedLeads({ leads, onUpdate, onRemove, onClear, onOpen }) {
  const [status, setStatus] = useState('all')
  const [text, setText] = useState('')
  const all = useMemo(() => Object.values(leads).sort((a, b) => b.savedAt.localeCompare(a.savedAt)), [leads])
  const counts = useMemo(() => {
    const c = Object.fromEntries(LEAD_STATUSES.map((s) => [s, 0]))
    all.forEach((l) => (c[l.status] = (c[l.status] || 0) + 1))
    return c
  }, [all])
  const q = text.trim().toLowerCase()
  const shown = all.filter(
    (l) =>
      (status === 'all' || l.status === status) &&
      (!q || [l.name, l.address, l.notes, l.categoryLabel, l.searchArea].some((x) => x?.toLowerCase().includes(q))),
  )

  if (all.length === 0) {
    return (
      <div className="empty-state">
        <p>No saved leads yet.</p>
        <p>Search an area, then tap ☆ on a business (or “Save all shown”) to add it here.</p>
      </div>
    )
  }

  return (
    <div className="saved-leads">
      <div className="pipeline" role="tablist">
        <button className={status === 'all' ? 'on' : ''} onClick={() => setStatus('all')}>All <b>{all.length}</b></button>
        {LEAD_STATUSES.map((s) => (
          <button key={s} className={status === s ? 'on' : ''} onClick={() => setStatus(s)}>
            {s} <b>{counts[s]}</b>
          </button>
        ))}
      </div>
      <div className="toolbar">
        <input type="search" placeholder="Search saved leads…" value={text} onChange={(e) => setText(e.target.value)} aria-label="Search saved leads" />
        <button className="btn" onClick={() => downloadCsv(shown, `leads-${new Date().toISOString().slice(0, 10)}.csv`)}>
          ⬇ Export CSV ({shown.length})
        </button>
        <button
          className="btn secondary danger"
          onClick={() => window.confirm(`Delete all ${all.length} saved leads from this browser? Export first if you want a copy.`) && onClear()}
        >
          Clear all
        </button>
      </div>
      <ul className="lead-list">
        {shown.map((l) => (
          <li key={l.id} className="lead-row">
            <div className="lead-main">
              <button className="link lead-name" onClick={() => onOpen(l.id)}>{l.name || `Unnamed ${l.type}`}</button>
              <ScoreBadge score={l.leadScore} />
              <p className="type">{l.categoryLabel} · {l.address || 'No address'}</p>
              <p className="contact">
                {l.phone && <a href={`tel:${l.phone.split(';')[0]}`}>📞 {l.phone}</a>}
                {l.email && <a href={`mailto:${l.email}`}>✉️ {l.email}</a>}
                {!l.phone && !l.email && <span className="muted">No phone or email in OSM</span>}
              </p>
            </div>
            <div className="lead-edit">
              <select value={l.status} onChange={(e) => onUpdate(l.id, { status: e.target.value })} aria-label="Lead status">
                {LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
              <textarea placeholder="Notes…" value={l.notes} onChange={(e) => onUpdate(l.id, { notes: e.target.value })} rows={2} aria-label="Notes" />
              <button className="link danger" onClick={() => onRemove(l.id)}>Remove</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
