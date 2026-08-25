// Centralized tunable constants (previously scattered as magic numbers
// across mockGenerator.js, alertLog.js, detailPanel.js, and charts.js).

/** How often the simulated telemetry feed advances (ms). */
export const TICK_INTERVAL_MS = 1000;

/** Rolling history length kept per metric, used to drive the trend charts. */
export const HISTORY_MAX_POINTS = 60;

/** Max alerts retained per vehicle (oldest trimmed first). */
export const MAX_ALERTS_PER_VEHICLE = 20;

/** Max alerts shown in the fleet-wide alert log strip. */
export const ALERT_LOG_VISIBLE_COUNT = 30;

/** Max alerts shown in the selected vehicle's detail panel. */
export const DETAIL_PANEL_ALERT_COUNT = 8;

/** Simulated per-tick min/max bounds for each telemetry metric. */
export const TELEMETRY_BOUNDS = {
  speed: [0, 130],
  temperature: [55, 115],
  battery: [0, 100],
  fuel: [0, 100],
};

/** Simulated max per-tick drift (+/-) for each telemetry metric. */
export const TELEMETRY_DRIFT = {
  speed: 4,
  temperature: 1,
  battery: 0.25,
  fuel: 0.4,
};
