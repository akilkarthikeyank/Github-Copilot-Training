# Vehicle Telemetry Dashboard

A simple, modern fleet telemetry dashboard built with HTML, CSS, and vanilla JavaScript.

It simulates live vehicle data (speed, temperature, battery, fuel, location), renders map and trend visuals, and includes Playwright E2E automation with screenshot/video capture.

## Features

- Fleet overview with KPI chips (vehicle count, active alerts, average speed, average fuel)
- Vehicle list with search/filter and keyboard selection support
- Interactive Leaflet map with status-based markers
- Detail panel for selected vehicle
- Live trend charts (Chart.js) for speed, temperature, battery, fuel
- Fleet event log and per-vehicle alert feed
- Simulated live telemetry tick updates (1-second interval)

## Tech Stack

- Frontend: HTML, CSS, vanilla JavaScript (ES modules)
- Map: Leaflet
- Charts: Chart.js
- Testing: Playwright

## Project Structure

```text
vehicle-telemetry-dashboard/
  index.html
  css/
    variables.css
    layout.css
    components.css
  js/
    main.js
    config.js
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
      dom.js
      format.js
      thresholds.js
  tests/
    e2e/
      dashboard.spec.ts
  playwright.config.js
  package.json
```

## System Flow

```mermaid
flowchart TD
  A[Browser loads index.html] --> B[main.js]
  B --> C[createSeedVehicles in mockData.js]
  C --> D[initState in state.js]
  D --> E[Initialize UI components]
  E --> E1[topBar]
  E --> E2[vehicleList]
  E --> E3[mapPanel]
  E --> E4[detailPanel]
  E --> E5[charts]
  E --> E6[alertLog]

  B --> F[setInterval tick every 1000ms]
  F --> G[tick in mockGenerator.js]
  G --> H[Update telemetry, location, status, alerts]
  H --> I[notify subscribers in state.js]
  I --> J[Components re-render from latest state]

  E2 --> K[User selects vehicle]
  K --> L[selectVehicle in state.js]
  L --> I
```

## Data/State Flow (Simple)

1. `mockData.js` seeds 6 vehicles with initial telemetry and route data.
2. `main.js` initializes shared state and mounts all UI components.
3. Every tick (`TICK_INTERVAL_MS` in `config.js`), `mockGenerator.js` updates telemetry and location.
4. State store publishes changes (`notify()`), and subscribed components update their own views.
5. User interactions (search/select/map click) update selected vehicle state and trigger targeted UI refresh.

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- Microsoft Edge installed (Playwright config currently uses Edge channel)

### Install

```bash
npm install
```

### Run Locally

Serve the folder with any static server:

```bash
npx http-server . -p 4173 -c-1 --silent
```

Then open:

```text
http://127.0.0.1:4173
```

## Testing

### Run E2E tests

```bash
npm test
```

### Optional modes

```bash
npm run test:headed
npm run test:ui
```

### Browser install helper

```bash
npm run pw:install
```

## Test Artifacts

Playwright is configured to capture artifacts for every test:

- Screenshots: `test-results/**/test-finished-1.png` (pass) and `test-failed-1.png` (fail)
- Videos: `test-results/**/video.webm`
- HTML report: `playwright-report/index.html`

## Config Knobs

In `js/config.js`:

- `TICK_INTERVAL_MS` controls update frequency
- `TELEMETRY_BOUNDS` controls metric min/max
- `TELEMETRY_DRIFT` controls per-tick random drift
- `ALERT_LOG_VISIBLE_COUNT`, `DETAIL_PANEL_ALERT_COUNT` control alert list depth

## Notes

- Backend/API integration is intentionally out of scope; data is mocked for frontend and QA workflow.
- Routing logic is simplified with small closed-loop patrol routes to keep vehicles in realistic inland zones.
