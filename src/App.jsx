import { useCallback, useEffect, useMemo, useState } from 'react'
import LocationPicker from './components/LocationPicker.jsx'
import CategoryPicker from './components/CategoryPicker.jsx'
import Filters from './components/Filters.jsx'
import { DEFAULT_FILTERS, applyFilters } from './lib/filters.js'
import VendorMap from './components/VendorMap.jsx'
import VendorList from './components/VendorList.jsx'
import VendorDetail from './components/VendorDetail.jsx'
import SavedLeads from './components/SavedLeads.jsx'
import { CATEGORIES, RADIUS_OPTIONS, DEFAULT_RADIUS, MAX_RESULTS } from './config/categories.js'
import { findVendors } from './lib/overpass.js'
import { formatDistance } from './lib/geo.js'
import { leadScore, useSavedLeads } from './lib/leads.js'
import { downloadCsv } from './lib/csv.js'
import './App.css'

export default function App() {
  const [location, setLocation] = useState(null)
  const [categoryIds, setCategoryIds] = useState([CATEGORIES[0].id])
  const [radius, setRadius] = useState(DEFAULT_RADIUS)
  const [vendors, setVendors] = useState([])
  const [status, setStatus] = useState('idle') // idle | loading | done | error
  const [error, setError] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [detailId, setDetailId] = useState(null)
  const [sort, setSort] = useState('score')
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [retryKey, setRetryKey] = useState(0)
  const [tab, setTab] = useState('search') // search | leads
  const [view, setView] = useState('list') // mobile toggle: list | map
  const { leads, save, update, remove, clear } = useSavedLeads()
  const savedIds = useMemo(() => new Set(Object.keys(leads)), [leads])

  const categories = useMemo(() => CATEGORIES.filter((c) => categoryIds.includes(c.id)), [categoryIds])
  const categoryText = categories.length === 1 ? categories[0].label.toLowerCase() : `${categories.length} business types`

  // Debounced auto-search whenever location, categories or radius change.
  useEffect(() => {
    if (!location) return
    const ctrl = new AbortController()
    const t = setTimeout(() => {
      setStatus('loading')
      setError(null)
      setSelectedId(null)
      findVendors(categories, location, radius, { signal: ctrl.signal, limit: MAX_RESULTS })
        .then((data) => {
          setVendors(data.map((v) => ({ ...v, leadScore: leadScore(v) })))
          setStatus('done')
        })
        .catch((e) => {
          if (ctrl.signal.aborted) return
          setVendors([])
          setError(e.message)
          setStatus('error')
        })
    }, 500)
    return () => {
      clearTimeout(t)
      ctrl.abort()
    }
  }, [location, categories, radius, retryKey])

  const shown = useMemo(() => {
    const list = applyFilters(vendors, filters, savedIds)
    const byName = (a, b) => (a.name || '\uffff').localeCompare(b.name || '\uffff')
    return list.sort((a, b) =>
      sort === 'name' ? byName(a, b) : sort === 'distance' ? a.distance - b.distance : b.leadScore - a.leadScore || a.distance - b.distance,
    )
  }, [vendors, filters, sort, savedIds])

  const unsavedShown = shown.filter((v) => !savedIds.has(v.id))
  const saveLead = useCallback((v) => save(v, location?.label), [save, location])
  const closeDetail = useCallback(() => setDetailId(null), [])
  const detail = vendors.find((v) => v.id === detailId) || leads[detailId]
  const origin = location?.source === 'gps' ? location : null
  const savedCount = savedIds.size

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>🎯 Local Lead Finder</h1>
          <p>Find local businesses to pitch, filter by what they're missing, and export them as leads. Free OpenStreetMap data.</p>
        </div>
        <nav className="tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'search'} className={tab === 'search' ? 'on' : ''} onClick={() => setTab('search')}>Find leads</button>
          <button role="tab" aria-selected={tab === 'leads'} className={tab === 'leads' ? 'on' : ''} onClick={() => setTab('leads')}>
            Saved leads {savedCount > 0 && <span className="pill">{savedCount}</span>}
          </button>
        </nav>
      </header>

      {tab === 'leads' && (
        <section className="panel">
          <SavedLeads leads={leads} onUpdate={update} onRemove={remove} onClear={clear} onOpen={setDetailId} />
        </section>
      )}

      {tab === 'search' && (
        <>
          <section className="controls">
            <LocationPicker location={location} onChange={setLocation} />
            <CategoryPicker value={categoryIds} onChange={setCategoryIds} />
            <div className="radius">
              <label className="field-label" htmlFor="radius">Radius</label>
              <select id="radius" value={radius} onChange={(e) => setRadius(Number(e.target.value))}>
                {RADIUS_OPTIONS.map((r) => (
                  <option key={r} value={r}>{formatDistance(r)}</option>
                ))}
              </select>
            </div>
          </section>

          <div className="view-toggle" role="tablist">
            <button role="tab" aria-selected={view === 'list'} className={view === 'list' ? 'on' : ''} onClick={() => setView('list')}>List</button>
            <button role="tab" aria-selected={view === 'map'} className={view === 'map' ? 'on' : ''} onClick={() => setView('map')}>Map</button>
          </div>

          <main className={`results view-${view}`}>
            <section className="list-pane">
              {!location && (
                <div className="empty-state">
                  <p>👆 Choose an area to start: search for a city or use your current location.</p>
                </div>
              )}

              {location && <Filters filters={filters} onChange={setFilters} radius={radius} />}

              {status === 'loading' && (
                <div className="loading" aria-live="polite">
                  <span className="spinner" /> Searching for {categoryText}… (public servers can take a few seconds)
                </div>
              )}

              {status === 'error' && (
                <div className="error-box" role="alert">
                  <p>{error}</p>
                  <button className="btn" onClick={() => setRetryKey((k) => k + 1)}>Try again</button>
                </div>
              )}

              {status === 'done' && vendors.length > 0 && (
                <div className="results-bar">
                  <p className="count" aria-live="polite">
                    <strong>{shown.length}</strong> of {vendors.length} within {formatDistance(radius)}
                    {vendors.length >= MAX_RESULTS && ' (result cap reached, narrow the radius)'}
                  </p>
                  <div className="results-actions">
                    <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by">
                      <option value="score">Best leads first</option>
                      <option value="distance">Nearest first</option>
                      <option value="name">Name A–Z</option>
                    </select>
                    <button className="btn secondary" disabled={!unsavedShown.length} onClick={() => save(unsavedShown, location?.label)}>
                      ☆ Save all shown ({unsavedShown.length})
                    </button>
                    <button className="btn secondary" disabled={!shown.length} onClick={() => downloadCsv(shown, `results-${new Date().toISOString().slice(0, 10)}.csv`)}>
                      ⬇ CSV
                    </button>
                  </div>
                </div>
              )}

              {status === 'done' && vendors.length === 0 && (
                <div className="empty-state">
                  <p>No {categoryText} found in OpenStreetMap within {formatDistance(radius)}.</p>
                  <p>Try a larger radius or more business types.</p>
                </div>
              )}

              {status === 'done' && vendors.length > 0 && shown.length === 0 && (
                <div className="empty-state"><p>No results match your filters.</p></div>
              )}

              {status === 'done' && (
                <VendorList vendors={shown} selectedId={selectedId} onSelect={setSelectedId} onOpen={setDetailId} savedIds={savedIds} onSave={saveLead} />
              )}
            </section>

            <section className="map-pane">
              <VendorMap
                center={location}
                radius={radius}
                vendors={status === 'done' ? shown : []}
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
            </section>
          </main>
        </>
      )}

      {detail && (
        <VendorDetail vendor={detail} origin={origin} onClose={closeDetail} saved={savedIds.has(detail.id)} onSave={saveLead} />
      )}

      <footer className="app-footer">
        Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors (ODbL) ·
        Geocoding by Nominatim · Business data via Overpass API · Saved leads stay in this browser
      </footer>
    </div>
  )
}
