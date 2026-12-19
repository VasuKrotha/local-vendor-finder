# Local Lead Finder

Find local businesses to pitch (jewelry shops, restaurants, pharmacies, electronics, grocery and more), filter them by what they're missing (no website, no socials), save the best ones as leads, track them through a pipeline, and export a CSV. 100% free: no API keys, no backend, no billing. Everything comes from OpenStreetMap.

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
- **Business types**: multi-select chips driven by `src/config/categories.js`.
- **Lead score (0–100)**: favours businesses you can contact (phone/email) that lack a website or socials. Tune it with `LEAD_SCORE_WEIGHTS` in `src/config/categories.js`.
- **Lead filters**: has/missing website, phone, email, social links and opening hours; independent vs chain; minimum lead score; max distance; named only; hide already-saved leads; free-text search.
- **Saved leads**: one-click save (or "Save all shown"), pipeline statuses (New → Contacted → Interested → Won/Lost), notes, and search. Stored in the browser's localStorage.
- **CSV export** of the current results or saved leads (UTF‑8 with BOM, safe from spreadsheet formula injection).
- **Results**: list of cards + map markers. Clicking a marker highlights and scrolls to its card; clicking a card highlights the marker and opens a detail view.
- **Details**: name, type, address, distance, coordinates, plus phone, website, email, opening hours, cuisine, brand and wheelchair access when OSM has them. Directions links to OpenStreetMap and Google Maps.
- **Sort**: best leads first, nearest or name. Radius 1–20 km.
- **Resilience**: loading states, "no results" state, friendly messages for Overpass timeouts and rate limits, automatic fallback to a second Overpass mirror, retry button, 5‑minute response cache.
- **Mobile**: stacked layout with a List/Map toggle.

## Free hosting (no credit card)

It's a static site, so it needs no server. React runs in the browser and calls the free OSM APIs directly.

**Cloudflare Pages** (recommended: free, unlimited bandwidth, works with private repos):
1. Go to https://dash.cloudflare.com → Workers & Pages → Create → Pages → Connect to Git, and pick this repo.
2. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
3. Deploy. Every push to `main` redeploys, and PRs get preview URLs.

Netlify and Vercel free tiers work the same way, with the same build command and `dist` output. GitHub Pages only works on private repos with a paid GitHub plan, so use one of the above for a private repo.

Saved leads live in each visitor's own browser, so nobody else can see them. Export a CSV to back them up or move them to a spreadsheet or CRM.

## Design and functionality prompts

See [`docs/PROMPTS.md`](docs/PROMPTS.md) for the Claude Code (functionality) and Antigravity (design) prompts, and [`docs/DESIGN_BRIEF.md`](docs/DESIGN_BRIEF.md) for the class names the design layer must keep.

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

OSM data is community-maintained: coverage varies by city, and there are **no ratings, reviews or photos** (those need paid APIs like Google Places). Many places lack phone/website tags. Each detail view links to the OSM entry so anyone can fix or add info.

When contacting leads, follow your local anti-spam and privacy rules (e.g. India's DPDP Act, GDPR, CAN-SPAM). OSM data is ODbL-licensed, so credit OpenStreetMap if you redistribute it.
