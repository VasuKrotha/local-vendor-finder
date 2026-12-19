# Local Lead Finder: prompts for Claude Code and Antigravity

The plan is to split the work. Claude Code owns the functionality: data, filters, lead storage and export. Antigravity owns the visual design. Both tools work in the same repo, so each prompt says which files that tool may change. That way the design pass can't break the logic, and new features don't undo the design.

---

## Prompt 1: Claude Code (functionality)

> You are working on **Local Lead Finder**, a React + Vite app in this repo. It helps a freelancer or agency find local businesses to pitch and track them as leads. It must stay **100% free to run**: no paid APIs, no backend server, no credit card. It is deployed as a static site on Cloudflare Pages (free tier).
>
> **Data sources (all free, no keys):**
> - Nominatim (`src/lib/nominatim.js`) for place search and reverse geocoding. Max 1 request/second, debounced input, cached.
> - Overpass API (`src/lib/overpass.js`) for businesses near a point, by OSM tags. It has two mirrors, a 30 s timeout and a 5‑minute cache.
> - OpenStreetMap tiles through react-leaflet (`src/components/VendorMap.jsx`).
>
> **What exists today:**
> - Location search and "use my location", a radius of 1 to 20 km, and multi-select business types from `src/config/categories.js`.
> - Lead score of 0 to 100 (`src/lib/leads.js`, weights in `LEAD_SCORE_WEIGHTS`). It rewards a business you can reach (phone or email) that is missing a website or social links.
> - Filters (`src/lib/filters.js` and `src/components/Filters.jsx`): text, has/missing website, phone, email, social and hours, independent vs chain, minimum lead score, max distance, named only, and hide saved.
> - Sorting by best lead, nearest, or name.
> - Saved leads in localStorage, with pipeline statuses (New, Contacted, Interested, Won, Lost), notes, and CSV export (`src/lib/csv.js`, which guards against formula injection).
> - Unit tests in `src/lib/__tests__` (`npm test`).
>
> **Rules:**
> - Keep all business logic in `src/lib` and `src/config`. Components should only wire state to UI.
> - **Don't rename** existing component props or CSS class names, because the design layer (Antigravity) depends on them. If you need new UI, add new class names and list them in `docs/DESIGN_BRIEF.md` under "Hooks for design".
> - Respect OSM usage policies (no bulk scraping loops, keep caching and throttling) and keep the ODbL attribution visible.
> - Add or extend unit tests for every new piece of logic, and run `npm test && npm run build` before you commit.
>
> **Next tasks (do them in order, one commit each):**
> 1. **Search history and saved searches:** store the last 10 searches (area, types, radius, filters) in localStorage and let the user re-run one with a click.
> 2. **Lead import/export:** import a CSV that was exported earlier (merge by OSM id), and export JSON for backup.
> 3. **Bulk actions on saved leads:** multi-select, change status, delete, export the selection.
> 4. **Outreach helpers:** per-lead "Copy pitch" with a template from `src/config/pitchTemplates.js` (placeholders `{name}`, `{area}`, `{missing}`), plus WhatsApp (`https://wa.me/<digits>`) and mailto links with that text filled in.
> 5. **More categories:** salons, gyms, dentists, clinics, real-estate agents, hotels, car repair, tutors, each mapped to OSM tags.
> 6. **Shareable URL state:** encode area, types, radius and filters in the URL query so a search can be bookmarked.
> 7. **(Optional, still free) Cloud sync:** if the user wants leads on several devices, add an opt-in Supabase free-tier sync behind an env flag. The app must keep working fully offline with localStorage when it isn't configured.

---

## Prompt 2: Antigravity (design)

> Redesign the UI of **Local Lead Finder**, a React + Vite app in this repo, so it looks like a polished, modern **lead-generation SaaS dashboard**. The logic is already built. Your job is **visual design and layout only**.
>
> **Files you may change:** `src/App.css`, `src/index.css`, `index.html` (fonts and meta), and the JSX markup **structure** inside `src/components/*.jsx` and `src/App.jsx`. You may add wrapper elements and icons.
>
> **Files you must not change:** anything in `src/lib/`, `src/config/`, `src/lib/__tests__/`, or any state, props, handlers or data flow in components. Keep every existing `className` working, or update the CSS to match if you rename one. `npm test && npm run build` must still pass.
>
> **Product:** a freelancer or agency picks an area and business types, filters for businesses that are reachable but missing a website or socials, saves the best ones as leads, tracks them through a pipeline, and exports a CSV.
>
> **Design direction:**
> - Clean, confident and data-dense like Linear, Attio or HubSpot, but friendly. Light theme first, with an optional dark theme through a `[data-theme="dark"]` CSS variable set.
> - Font: Inter, or a system UI font as fallback. 14px base, an 8px spacing grid, 10 to 12px radius, subtle shadows.
> - Palette: one strong primary colour (indigo or blue), neutral greys, and semantic lead-score colours: hot = green, warm = amber, cold = grey. Missing-info badges in soft red, present-info badges in soft green.
> - Every colour, radius and spacing value goes in CSS custom properties in `src/index.css`.
>
> **Layout:**
> - **Desktop (≥ 1024px):** a top app bar with the logo "Local Lead Finder", the tabs "Find leads" and "Saved leads (count)", and a theme toggle. Below it, a search bar row with location search, business-type chips and radius. Then a 3-column workspace: **filters sidebar** (left, 260px, sticky) | **results list** (middle, about 420px, scrollable) | **map** (right, fills the rest).
> - **Tablet (640–1023px):** filters move into a collapsible drawer, with the list and map side by side.
> - **Mobile (< 640px):** stacked layout with the existing List/Map toggle as a segmented control. Filters open in a bottom sheet. Result cards are full width, and the save (☆) button is at least 44px.
>
> **Components to design (class names already in the code):**
> - `.vendor-card`: the result card with name, `.score` badge (hot/warm/cold), type, distance, address, `.badge.yes` / `.badge.no` contact chips, and the `.save-btn` star. The `.selected` state must be obvious.
> - `.filters`: the sidebar with `.tri` / `.seg` segmented controls (Any / Has / Missing), `.range` sliders, checkboxes, and a reset link with an active-filter `.pill` count.
> - `.results-bar`: the result count, sort select, "Save all shown" and "CSV" buttons.
> - `.saved-leads`: the `.pipeline` status tabs with counts, a toolbar (search, Export CSV, Clear all), and `.lead-row` with lead info on the left and the status select, notes and remove on the right. Consider a Kanban option later, but keep the list first.
> - `.modal`: the business detail view, with clear primary ("Save as lead") and secondary (directions) actions.
> - Map pins `.pin`, `.pin-active` and `.you-are-here`.
> - Empty, loading (`.spinner`) and error (`.error-box`) states, with friendly illustrations or icons.
>
> **Accessibility:** WCAG AA contrast, visible focus rings, keep the existing aria attributes, and support `prefers-reduced-motion`.
>
> **Deliverable:** the updated CSS and markup, plus short notes added to `docs/DESIGN_BRIEF.md` that describe the design tokens you chose.
