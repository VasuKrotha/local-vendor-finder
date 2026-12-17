import { useCallback, useEffect, useMemo, useState } from 'react'
import LocationPicker from './components/LocationPicker.jsx'
import CategoryPicker from './components/CategoryPicker.jsx'
import VendorMap from './components/VendorMap.jsx'
import VendorList from './components/VendorList.jsx'
import VendorDetail from './components/VendorDetail.jsx'
import { CATEGORIES, RADIUS_OPTIONS, DEFAULT_RADIUS, MAX_RESULTS } from './config/categories.js'
import { findVendors } from './lib/overpass.js'
import { formatDistance } from './lib/geo.js'
import './App.css'

export default function App() {
  const [location, setLocation] = useState(null)
  const [categoryId, setCategoryId] = useState(CATEGORIES[0].id)
  const [radius, setRadius] = useState(DEFAULT_RADIUS)
  const [vendors, setVendors] = useState([])
  const [status, setStatus] = useState('idle') // idle | loading | done | error
  const [error, setError] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [detailId, setDetailId] = useState(null)
  const [sort, setSort] = useState('distance')
  const [filter, setFilter] = useState('')
  const [namedOnly, setNamedOnly] = useState(false)
  const [retryKey, setRetryKey] = useState(0)
  const [view, setView] = useState('list') // mobile toggle: list | map

  const category = CATEGORIES.find((c) => c.id === categoryId)

  // Debounced auto-search whenever location, category or radius changes.
  useEffect(() => {
    if (!location) return
    const ctrl = new AbortController()
    const t = setTimeout(() => {
      setStatus('loading')
      setError(null)
      setSelectedId(null)
      findVendors(category, location, radius, { signal: ctrl.signal, limit: MAX_RESULTS })
        .then((data) => {
          setVendors(data)
          setStatus('done')
        })
        .catch((e) => {
          if (ctrl.signal.aborted) return
          setVendors([])
          setError(e.message)
          setStatus('error')
        })
    }, 400)
    return () => {
      clearTimeout(t)
      ctrl.abort()
    }
  }, [location, category, radius, retryKey])

  const shown = useMemo(() => {
    const q = filter.trim().toLowerCase()
    let list = vendors.filter((v) => (!namedOnly || v.name) && (!q ||
      [v.name, v.address, v.type, v.cuisine, v.brand].some((f) => f?.toLowerCase().includes(q))))
    list = [...list].sort((a, b) =>
      sort === 'name'
        ? (a.name || '\uffff').localeCompare(b.name || '\uffff')
        : a.distance - b.distance,
    )
    return list
  }, [vendors, filter, sort, namedOnly])

  const closeDetail = useCallback(() => setDetailId(null), [])
  const detail = vendors.find((v) => v.id === detailId)
  const origin = location?.source === 'gps' ? location : null

  return (
    <div className="app">
      <header className="app-header">
        <h1>🗺️ Local Vendor Finder</h1>
        <p>Find shops and services near any place, powered by free OpenStreetMap data.</p>
      </header>

      <section className="controls">
        <LocationPicker location={location} onChange={setLocation} />
        <CategoryPicker value={categoryId} onChange={setCategoryId} />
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
              <p>👆 Choose a location to start: search for a city or use your current location.</p>
            </div>
          )}

          {location && (
            <div className="toolbar">
              <input
                type="search"
                placeholder="Filter results…"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                aria-label="Filter results"
              />
              <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by">
                <option value="distance">Nearest first</option>
                <option value="name">Name A–Z</option>
              </select>
              <label className="checkbox">
                <input type="checkbox" checked={namedOnly} onChange={(e) => setNamedOnly(e.target.checked)} /> Named only
              </label>
            </div>
          )}

          {status === 'loading' && (
            <div className="loading" aria-live="polite">
              <span className="spinner" /> Searching for {category.label.toLowerCase()}… (public servers can take a few seconds)
            </div>
          )}

          {status === 'error' && (
            <div className="error-box" role="alert">
              <p>{error}</p>
              <button className="btn" onClick={() => setRetryKey((k) => k + 1)}>Try again</button>
            </div>
          )}

          {status === 'done' && (
            <p className="count" aria-live="polite">
              {shown.length} of {vendors.length} {category.label.toLowerCase()} within {formatDistance(radius)}
              {vendors.length >= MAX_RESULTS && ' (showing the first results, narrow the radius for more precision)'}
            </p>
          )}

          {status === 'done' && vendors.length === 0 && (
            <div className="empty-state">
              <p>No {category.label.toLowerCase()} found in OpenStreetMap within {formatDistance(radius)}.</p>
              <p>Try a larger radius or another category.</p>
            </div>
          )}

          {status === 'done' && vendors.length > 0 && shown.length === 0 && (
            <div className="empty-state"><p>No results match your filter.</p></div>
          )}

          {status === 'done' && (
            <VendorList vendors={shown} selectedId={selectedId} onSelect={setSelectedId} onOpen={setDetailId} />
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

      {detail && <VendorDetail vendor={detail} origin={origin} onClose={closeDetail} />}

      <footer className="app-footer">
        Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors ·
        Geocoding by Nominatim · Vendor data via Overpass API
      </footer>
    </div>
  )
}
