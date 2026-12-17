# Local Vendor Finder

Pick a location and a vendor type (jewelry shops, restaurants, pharmacies, electronics, grocery and more) and see matching places on a map with their details. 100% free: no API keys, no billing. Everything comes from OpenStreetMap.

## Stack

- React + Vite
- [react-leaflet](https://react-leaflet.js.org/) + Leaflet with OpenStreetMap tiles
- [Nominatim](https://nominatim.org/) for city/address search and reverse geocoding
- [Overpass API](https://wiki.openstreetmap.org/wiki/Overpass_API) for finding vendors near a point

## Run it

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # unit tests for the Overpass/geo helpers
npm run build   # production build in dist/
```

## Features

- **Location**: search-as-you-type (debounced, throttled to 1 request/sec for Nominatim) or "Use my location" via the browser Geolocation API.
- **Vendor type**: chip selector driven by `src/config/categories.js`.
- **Results**: list of cards + map markers. Clicking a marker highlights and scrolls to its card; clicking a card highlights the marker and opens a detail view.
- **Details**: name, type, address, distance, coordinates, plus phone, website, email, opening hours, cuisine, brand and wheelchair access when OSM has them. Directions links to OpenStreetMap and Google Maps.
- **Filter / sort**: text filter, "named only", sort by distance or name, radius 1–10 km.
- **Resilience**: loading states, "no results" state, friendly messages for Overpass timeouts and rate limits, automatic fallback to a second Overpass mirror, retry button, 5‑minute response cache.
- **Mobile**: stacked layout with a List/Map toggle.

## Adding or changing categories

Edit `src/config/categories.js`. Each category lists OSM `[key, value]` tag pairs; a place matches if any pair matches:

```js
{ id: 'florist', label: 'Florists', icon: '💐', tags: [['shop', 'florist']] }
```

Browse tags at https://wiki.openstreetmap.org/wiki/Map_features.

## Configuration (optional)

Create `.env.local` to point at different servers (e.g. your own Overpass/Nominatim instance for heavier use):

```
VITE_NOMINATIM_URL=https://nominatim.openstreetmap.org
VITE_OVERPASS_URLS=https://overpass-api.de/api/interpreter,https://overpass.kumi.systems/api/interpreter
```

## Usage policies

The public OSM services are free but shared. This app debounces input, limits Nominatim to 1 req/s, caches responses and only queries Overpass after you pick a location. For production traffic, follow the [Nominatim](https://operations.osmfoundation.org/policies/nominatim/) and [tile](https://operations.osmfoundation.org/policies/tiles/) usage policies, or use a hosted/self-run instance. Keep the OpenStreetMap attribution visible.

## Data notes

OSM data is community-maintained: coverage varies by city, and there are no reviews or photos. Many places lack phone/website tags. Each detail view links to the OSM entry so anyone can fix or add info.
