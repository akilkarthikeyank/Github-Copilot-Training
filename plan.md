# Vehicle Telemetry Visualization Dashboard — Plan

## 1. Overview

A single-page, dark/futuristic fleet monitoring dashboard for fleet operators, built with plain **HTML + CSS + vanilla JavaScript** (no build step). It shows a fleet-wide overview, an interactive map of vehicle locations, per-vehicle telemetry detail, historical trend charts, and status/alerts — all driven by realistic **mock data** (no backend).

External libraries are limited to drop-in `<script>`/`<link>` CDN includes (no bundler, no framework):
- **Leaflet.js** (CDN) — interactive map + markers. Lightweight, no build step, fits "vanilla JS" constraint.
- **Chart.js** (CDN) — line/sparkline charts for speed, temperature, battery, fuel trends.

If a fully dependency-free version is preferred later, the map can fall back to a static SVG/canvas grid-plot and charts to hand-rolled `<canvas>` drawing — noted as an alternative in section 8.

## 2. Visual Design System (dark, premium, futuristic — not gamer-styled)

- **Palette**: near-black background (`#0b0e14` / `#10141c`), elevated panel surface (`#151a24`), subtle border (`#232a38`), accent cyan/teal (`#2dd4bf` or `#38bdf8`) for primary highlights, muted amber (`#f59e0b`) for warnings, red (`#ef4444`) for critical alerts, green (`#22c55e`) for "OK/online" status. Avoid neon glows, gradients, or game-HUD motifs — keep it flat, precise, and professional (think aerospace/ops console, not RGB gaming rig).
- **Typography**: a clean geometric/grotesque sans (`Inter`, `Roboto`, or system-ui stack) for body text; tabular/monospace numerals (`"Roboto Mono"` or `ui-monospace`) for telemetry values so digits align.
- **Layout language**: sharp-cornered or minimally-rounded (4–8px) cards, thin 1px borders instead of heavy shadows, generous whitespace, small-caps or letter-spaced uppercase labels for section headers (common in ops dashboards).
- **Motion**: subtle only — fade/slide transitions on panel updates, smooth chart redraws, no bouncing/pulsing animations except a small pulsing dot for "live" status.

## 3. Page Layout

```
┌─────────────────────────────────────────────────────────────────┐
│ Top Bar: Logo/Title | Fleet-wide KPIs (active, alerts, avg speed)│
├───────────────┬─────────────────────────────┬───────────────────┤
│ Left Sidebar  │        Map Panel            │  Detail Panel     │
│ Vehicle List  │  (Leaflet map w/ markers,   │  (selected        │
│ (status dots, │   color-coded by status)    │   vehicle:        │
│  search/filter│                             │   telemetry +     │
│  by status)   │                             │   trend charts +  │
│               │                             │   alerts/status)  │
├───────────────┴─────────────────────────────┴───────────────────┤
│ Bottom Strip (optional, collapsible): Alerts/Event Log timeline │
└─────────────────────────────────────────────────────────────────┘
```

- **Responsive behavior**: 3-column grid (sidebar / map / detail) on desktop (≥1200px) via CSS Grid → 2-column (sidebar collapses to icon rail + map/detail stacked) on tablet (≥768px) → single-column stacked (top bar → vehicle list as horizontal scroll chips → map → detail → alerts) on mobile (<768px). Use CSS Grid `grid-template-areas` with media query breakpoints, no JS layout logic needed.

## 4. Core Components

1. **Top Bar / Fleet KPIs**
   - Fleet name/title, live clock, "N vehicles online" pulsing indicator.
   - KPI chips: Total vehicles, Active alerts count, Average fleet speed, Average fuel level.

2. **Vehicle List (Sidebar)**
   - Scrollable list of vehicle cards: name/ID, status dot (green=OK, amber=warning, red=critical, gray=offline), current speed, fuel %.
   - Click → selects vehicle (highlights on map, populates Detail Panel).
   - Filter/search input at top (by name or status).

3. **Map Panel**
   - Leaflet map (dark tile layer, e.g., CARTO dark-matter tiles) centered on fleet bounding box.
   - Custom markers colored by vehicle status; popup on click with quick stats.
   - Selecting a vehicle (from list or marker) pans/zooms and syncs Detail Panel.

4. **Detail Panel (selected vehicle)**
   - Header: vehicle name/ID, status badge, last-updated timestamp.
   - Live metric tiles: Speed (mph/km-h), Temperature (°C), Battery (%), Fuel (%) — each with icon, numeric value, and a small trend sparkline or delta arrow.
   - Trend charts: 4 Chart.js line charts (or 1 tabbed chart) for Speed, Temperature, Battery, Fuel over the last N minutes.
   - Status & Alerts list scoped to this vehicle (e.g., "Low fuel", "Engine temp high"), each with severity color and timestamp.

5. **Alerts / Event Log (bottom strip, collapsible)**
   - Chronological feed across the whole fleet, newest first, color-coded by severity, click-through to select the related vehicle.

## 5. Mock Data Model

```js
// data/mockData.js
const VEHICLES = [
  {
    id: "veh-001",
    name: "Truck 01",
    status: "ok",              // "ok" | "warning" | "critical" | "offline"
    location: { lat: 37.7749, lng: -122.4194 },
    telemetry: {
      speed: 62,                // km/h
      temperature: 78,          // °C (engine)
      battery: 91,              // %
      fuel: 64                 // %
    },
    history: {                 // rolling arrays for charts, timestamped
      speed: [/* {t, v} ... */],
      temperature: [/* ... */],
      battery: [/* ... */],
      fuel: [/* ... */]
    },
    alerts: [
      { id, severity: "warning", message: "Fuel below 20%", timestamp }
    ]
  },
  // ...5-8 more vehicles with varied routes/statuses
];
```

- **Generator (`data/mockGenerator.js`)**: seeds ~6–8 vehicles with distinct starting locations/routes; on a `setInterval` tick (e.g., every 2s):
  - Nudges `lat`/`lng` along a simple pseudo-route (small bounded random walk or predefined waypoint loop) to simulate movement.
  - Applies bounded random drift to speed/temperature/battery/fuel (clamped to realistic ranges, e.g., speed 0–120 km/h, temp 60–110°C, battery/fuel 0–100%).
  - Pushes new `{t, v}` points into each `history` array, trims to last ~30–60 points (rolling window).
  - Recomputes `status` from thresholds (e.g., fuel < 15% → warning, temp > 105°C → critical) and appends to `alerts` when a threshold is newly crossed (avoid duplicate spam — only fire on state transition).
- This module is the single source of truth; UI modules only read from it and re-render, never mutate telemetry directly.

## 6. JavaScript Architecture (vanilla, modular via ES modules)

```
js/
  main.js            // app entry: init map, render initial UI, start ticker
  state.js           // in-memory store: vehicles array, selectedVehicleId, subscribe/notify pattern
  data/
    mockData.js       // seed data
    mockGenerator.js  // tick() function mutating state, threshold/alert logic
  components/
    topBar.js         // renders fleet KPIs
    vehicleList.js     // renders sidebar list, handles selection clicks
    mapPanel.js        // Leaflet init, marker sync, selection sync
    detailPanel.js      // metric tiles + status/alerts for selected vehicle
    charts.js            // Chart.js instances for the 4 trend charts, update-in-place
    alertLog.js           // bottom strip event feed
  utils/
    format.js          // number/unit formatting, time-ago formatting
    thresholds.js       // shared threshold constants + status classification fn
```

- **Pattern**: simple pub/sub `state.js` (no framework) — components subscribe to state changes and re-render only their own DOM subtree; `mockGenerator.tick()` mutates state then calls `state.notify()`.
- **No global DOM queries scattered around** — each component owns a root element reference and updates via targeted `textContent`/class toggles to minimize reflow.
- **Chart updates**: use Chart.js `update('none')` (no animation) on each tick for smooth, non-janky trend redraw instead of destroying/recreating chart instances.

## 7. File Structure

```
vehicle-telemetry-dashboard/
  index.html
  css/
    variables.css      // color/spacing/typography tokens
    layout.css          // grid layout + responsive breakpoints
    components.css        // card, list, badge, chip, chart-container styles
  js/
    main.js
    state.js
    data/
      mockData.js
      mockGenerator.js
    components/
      topBar.js
      vehicleList.js
      mapPanel.js
      detailPanel.js
      charts.js
      alertLog.js
    utils/
      format.js
      thresholds.js
```

## 8. Build Order (implementation steps)

1. Scaffold folder structure + `index.html` shell with CDN includes (Leaflet, Chart.js, Google Fonts for Inter/Roboto Mono) and empty containers for each panel.
2. Write `css/variables.css` (design tokens) and `css/layout.css` (CSS Grid page skeleton + responsive breakpoints) — verify empty layout looks correct at 3 breakpoints before adding content.
3. Build `data/mockData.js` + `data/mockGenerator.js` — seed realistic vehicles, implement `tick()` drift/threshold logic, unit-testable in isolation (open in browser console and log output).
4. Implement `state.js` pub/sub store.
5. Build `components/topBar.js` and `components/vehicleList.js`; wire selection → `state`.
6. Build `components/mapPanel.js` (Leaflet dark tiles, marker rendering, click-to-select, pan-to-selected).
7. Build `components/detailPanel.js` (metric tiles, status/alerts) for the selected vehicle.
8. Build `components/charts.js` (4 Chart.js line charts fed from `history` arrays, live update).
9. Build `components/alertLog.js` (fleet-wide feed, collapsible).
10. Wire `main.js`: init all components, start `setInterval` ticker calling `mockGenerator.tick()`.
11. Polish pass: hover/focus states, transitions, accessibility (color contrast, `aria-live` on alert feed, keyboard-selectable vehicle list items).
12. Cross-check responsive behavior and reduce-motion preference (`prefers-reduced-motion`) for chart/marker transitions.

**Alternative (zero-dependency) fallback**, if CDN libraries are undesired:
- Replace Leaflet with a static SVG/canvas mini-map plotting vehicles on a simplified coordinate grid (no real basemap).
- Replace Chart.js with hand-rolled `<canvas>` line-drawing in `charts.js` using the same `history` data.
- Everything else in this plan is unchanged.

## 9. Verification

1. Open `index.html` in a browser — confirm 3-panel layout renders with seeded vehicles, map markers, and default-selected vehicle detail.
2. Watch for 30–60s: confirm marker positions drift, metric tiles and charts update live without console errors or layout jumps.
3. Click multiple vehicles in the list and on the map — confirm detail panel, charts, and map focus stay in sync.
4. Temporarily lower a vehicle's fuel/raise temperature in `mockData.js` to confirm status badge, marker color, and alert feed correctly reflect warning/critical states.
5. Resize/device-toolbar test at desktop/tablet/mobile widths — confirm grid reflows per section 3 with no overflow/clipping.
6. Run a quick color-contrast check on text/background pairs (esp. status colors on dark background) for accessibility.

## 10. Scope Boundaries

- **In scope**: fleet overview, interactive map, vehicle selection/detail, 4 trend charts, status/alerts, responsive dark UI, mock data + simulated live updates.
- **Out of scope**: real backend/API integration, authentication, historical data persistence (beyond in-memory rolling window), routing/geofencing logic, multi-tenant support.
