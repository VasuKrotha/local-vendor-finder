import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Simple CSS-based pins avoid Leaflet's default-icon asset path issues with bundlers.
const vendorIcon = (highlighted) =>
  L.divIcon({
    className: '',
    html: `<div class="pin ${highlighted ? 'pin-active' : ''}"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 24],
    popupAnchor: [0, -22],
  })
const ICON = vendorIcon(false)
const ICON_ACTIVE = vendorIcon(true)
const CENTER_ICON = L.divIcon({ className: '', html: '<div class="you-are-here"></div>', iconSize: [18, 18], iconAnchor: [9, 9] })

function FitView({ center, radius, vendors }) {
  const map = useMap()
  // Only refit when the set of results changes, not on unrelated re-renders.
  const key = vendors.map((v) => v.id).join('|')
  useEffect(() => {
    if (!center) return
    if (vendors.length) {
      const b = L.latLngBounds(vendors.map((v) => [v.lat, v.lon]))
      b.extend([center.lat, center.lon])
      map.fitBounds(b, { padding: [30, 30], maxZoom: 16 })
    } else {
      map.fitBounds(L.latLng(center.lat, center.lon).toBounds(radius * 2))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [center, radius, key, map])
  return null
}

// Keeps tiles correct when the map container is resized or shown (e.g. mobile List/Map toggle).
function AutoResize() {
  const map = useMap()
  useEffect(() => {
    const ro = new ResizeObserver(() => map.invalidateSize())
    ro.observe(map.getContainer())
    return () => ro.disconnect()
  }, [map])
  return null
}

function FlyToSelected({ vendor }) {
  const map = useMap()
  useEffect(() => {
    if (vendor) map.flyTo([vendor.lat, vendor.lon], Math.max(map.getZoom(), 16), { duration: 0.6 })
  }, [vendor, map])
  return null
}

function VendorMarker({ vendor, active, onSelect }) {
  const ref = useRef(null)
  useEffect(() => {
    if (active) ref.current?.openPopup()
  }, [active])
  return (
    <Marker
      ref={ref}
      position={[vendor.lat, vendor.lon]}
      icon={active ? ICON_ACTIVE : ICON}
      zIndexOffset={active ? 1000 : 0}
      eventHandlers={{ click: () => onSelect(vendor.id) }}
    >
      <Popup>
        <strong>{vendor.name || `Unnamed ${vendor.type}`}</strong>
        <br />
        {vendor.address || vendor.type}
      </Popup>
    </Marker>
  )
}

export default function VendorMap({ center, radius, vendors, selectedId, onSelect }) {
  const selected = vendors.find((v) => v.id === selectedId)
  return (
    <MapContainer
      className="map"
      center={center ? [center.lat, center.lon] : [20, 0]}
      zoom={center ? 13 : 2}
      scrollWheelZoom
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      {center && (
        <>
          <Marker position={[center.lat, center.lon]} icon={CENTER_ICON} interactive={false} />
          <Circle center={[center.lat, center.lon]} radius={radius} pathOptions={{ color: '#2563eb', weight: 1, fillOpacity: 0.05 }} />
        </>
      )}
      {vendors.map((v) => (
        <VendorMarker key={v.id} vendor={v} active={v.id === selectedId} onSelect={onSelect} />
      ))}
      <FitView center={center} radius={radius} vendors={vendors} />
      <FlyToSelected vendor={selected} />
      <AutoResize />
    </MapContainer>
  )
}
