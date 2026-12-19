import { useEffect, useRef, useState } from 'react'
import { searchPlaces, reverseGeocode } from '../lib/nominatim.js'

function useDebounced(value, delay) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return v
}

export default function LocationPicker({ location, onChange }) {
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [open, setOpen] = useState(false)
  const [searching, setSearching] = useState(false)
  const [locating, setLocating] = useState(false)
  const [error, setError] = useState(null)
  const [active, setActive] = useState(-1)
  const skipNext = useRef(false)
  const debounced = useDebounced(query, 600)

  useEffect(() => {
    if (skipNext.current) {
      skipNext.current = false
      return
    }
    if (debounced.trim().length < 3) {
      setSuggestions([])
      return
    }
    const ctrl = new AbortController()
    setSearching(true)
    setError(null)
    searchPlaces(debounced, { signal: ctrl.signal })
      .then((r) => {
        setSuggestions(r)
        setOpen(true)
        setActive(-1)
      })
      .catch((e) => {
        if (e.name !== 'AbortError') setError(e.message)
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setSearching(false)
      })
    return () => ctrl.abort()
  }, [debounced])

  function choose(s) {
    skipNext.current = true
    setQuery(s.label)
    setOpen(false)
    setSuggestions([])
    onChange({ lat: s.lat, lon: s.lon, label: s.label, source: 'search' })
  }

  function useMyLocation() {
    if (!('geolocation' in navigator)) {
      setError('Your browser does not support location access.')
      return
    }
    setLocating(true)
    setError(null)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords
        const base = { lat, lon, label: 'My current location', source: 'gps' }
        onChange(base)
        setLocating(false)
        const name = await reverseGeocode(lat, lon).catch(() => null)
        if (name) {
          skipNext.current = true
          setQuery(name)
          onChange({ ...base, label: name })
        }
      },
      (err) => {
        setLocating(false)
        setError(
          err.code === err.PERMISSION_DENIED
            ? 'Location permission was denied. Search for a city instead.'
            : 'Could not get your location. Search for a city instead.',
        )
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    )
  }

  function onKeyDown(e) {
    if (!open || suggestions.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(a + 1, suggestions.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(a - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      choose(suggestions[Math.max(active, 0)])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className="location-picker">
      <label className="field-label" htmlFor="location-input">Location</label>
      <div className="location-row">
        <div className="autocomplete">
          <input
            id="location-input"
            type="search"
            placeholder="Search a city, area or address…"
            value={query}
            autoComplete="off"
            role="combobox"
            aria-expanded={open}
            aria-controls="location-suggestions"
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => suggestions.length && setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            onKeyDown={onKeyDown}
          />
          {searching && <span className="spinner small" aria-label="Searching" />}
          {open && suggestions.length > 0 && (
            <ul id="location-suggestions" className="suggestions" role="listbox">
              {suggestions.map((s, i) => (
                <li
                  key={s.id}
                  role="option"
                  aria-selected={i === active}
                  className={i === active ? 'active' : ''}
                  onMouseDown={(e) => {
                    e.preventDefault()
                    choose(s)
                  }}
                >
                  {s.label}
                </li>
              ))}
            </ul>
          )}
          {open && !searching && debounced.trim().length >= 3 && suggestions.length === 0 && (
            <div className="suggestions empty">No places found</div>
          )}
        </div>
        <button type="button" className="btn secondary" onClick={useMyLocation} disabled={locating}>
          {locating ? 'Locating…' : '📍 Use my location'}
        </button>
      </div>
      {error && <p className="error-text">{error}</p>}
      {location && (
        <p className="hint">
          Searching around: <strong>{location.label}</strong>
        </p>
      )}
      <p className="attribution">Search by <a href="https://nominatim.org" target="_blank" rel="noreferrer">Nominatim</a></p>
    </div>
  )
}
