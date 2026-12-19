import { useEffect } from 'react'
import { directionsLinks, formatDistance } from '../lib/geo.js'

function Row({ label, children }) {
  if (!children) return null
  return (
    <div className="detail-row">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}

export default function VendorDetail({ vendor, origin, onClose, saved, onSave }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!vendor) return null
  const links = directionsLinks(origin, vendor)
  const website = vendor.website && !/^https?:\/\//i.test(vendor.website) ? `https://${vendor.website}` : vendor.website

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="detail-title" onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose} aria-label="Close">×</button>
        <h2 id="detail-title">{vendor.name || `Unnamed ${vendor.type}`}</h2>
        <p className="type">{vendor.categoryLabel} · {vendor.type}</p>
        <dl>
          <Row label="Address">{vendor.address}</Row>
          <Row label="Distance">{formatDistance(vendor.distance)} away</Row>
          <Row label="Phone">{vendor.phone && <a href={`tel:${vendor.phone.split(';')[0]}`}>{vendor.phone}</a>}</Row>
          <Row label="Website">{website && <a href={website} target="_blank" rel="noreferrer">{vendor.website}</a>}</Row>
          <Row label="Email">{vendor.email && <a href={`mailto:${vendor.email}`}>{vendor.email}</a>}</Row>
          <Row label="Instagram">{vendor.instagram}</Row>
          <Row label="Facebook">{vendor.facebook}</Row>
          <Row label="WhatsApp">{vendor.whatsapp}</Row>
          <Row label="Lead score">{vendor.leadScore != null && `${vendor.leadScore} / 100`}</Row>
          <Row label="Hours">{vendor.openingHours}</Row>
          <Row label="Cuisine">{vendor.cuisine}</Row>
          <Row label="Brand">{vendor.brand}</Row>
          <Row label="Wheelchair">{vendor.wheelchair}</Row>
          <Row label="Coordinates">{vendor.lat.toFixed(6)}, {vendor.lon.toFixed(6)}</Row>
        </dl>
        <div className="actions">
          <button className="btn" onClick={() => onSave(vendor)} disabled={saved}>
            {saved ? '★ Saved as lead' : '☆ Save as lead'}
          </button>
          <a className="btn secondary" href={links.osm} target="_blank" rel="noreferrer">Directions (OpenStreetMap)</a>
          <a className="btn secondary" href={links.google} target="_blank" rel="noreferrer">Directions (Google Maps)</a>
        </div>
        <p className="attribution">
          Data © OpenStreetMap contributors · <a href={vendor.osmUrl} target="_blank" rel="noreferrer">View or fix on OSM</a>
        </p>
      </div>
    </div>
  )
}
