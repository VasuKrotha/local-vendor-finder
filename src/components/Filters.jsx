import { formatDistance } from '../lib/geo.js'
import { DEFAULT_FILTERS, activeFilterCount } from '../lib/filters.js'


const TRI = [
  ['any', 'Any'],
  ['yes', 'Has'],
  ['no', 'Missing'],
]

function Tri({ label, value, onChange }) {
  return (
    <div className="tri">
      <span>{label}</span>
      <div className="seg" role="radiogroup" aria-label={label}>
        {TRI.map(([v, l]) => (
          <button key={v} type="button" role="radio" aria-checked={value === v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>
            {l}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function Filters({ filters, onChange, radius }) {
  const set = (k) => (v) => onChange({ ...filters, [k]: v })
  const count = activeFilterCount(filters)
  return (
    <details className="filters" open>
      <summary>
        Filters {count > 0 && <span className="pill">{count}</span>}
        {count > 0 && (
          <button type="button" className="link" onClick={(e) => { e.preventDefault(); onChange(DEFAULT_FILTERS) }}>
            Reset
          </button>
        )}
      </summary>
      <div className="filters-body">
        <input type="search" placeholder="Search name, address, type…" value={filters.text} onChange={(e) => set('text')(e.target.value)} aria-label="Search results" />
        <Tri label="Website" value={filters.website} onChange={set('website')} />
        <Tri label="Phone" value={filters.phone} onChange={set('phone')} />
        <Tri label="Email" value={filters.email} onChange={set('email')} />
        <Tri label="Social" value={filters.social} onChange={set('social')} />
        <Tri label="Opening hours" value={filters.hours} onChange={set('hours')} />
        <div className="tri">
          <span>Ownership</span>
          <select value={filters.chain} onChange={(e) => set('chain')(e.target.value)} aria-label="Ownership">
            <option value="any">Any</option>
            <option value="independent">Independent only</option>
            <option value="chain">Chains / brands only</option>
          </select>
        </div>
        <label className="range">
          <span>Min lead score: <strong>{filters.minScore}</strong></span>
          <input type="range" min="0" max="100" step="5" value={filters.minScore} onChange={(e) => set('minScore')(Number(e.target.value))} />
        </label>
        <label className="range">
          <span>Max distance: <strong>{formatDistance(filters.maxDistance ?? radius)}</strong></span>
          <input
            type="range"
            min="200"
            max={radius}
            step="100"
            value={Math.min(filters.maxDistance ?? radius, radius)}
            onChange={(e) => {
              const v = Number(e.target.value)
              set('maxDistance')(v >= radius ? null : v)
            }}
          />
        </label>
        <label className="checkbox"><input type="checkbox" checked={filters.namedOnly} onChange={(e) => set('namedOnly')(e.target.checked)} /> Named businesses only</label>
        <label className="checkbox"><input type="checkbox" checked={filters.hideSaved} onChange={(e) => set('hideSaved')(e.target.checked)} /> Hide already saved leads</label>
      </div>
    </details>
  )
}
