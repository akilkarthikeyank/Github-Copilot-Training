// Detail panel: selected vehicle's header, metric tiles, and alerts.
// (Trend charts are owned separately by charts.js so their <canvas>
// elements persist across renders instead of being recreated each tick.)

import { getSelectedVehicle, subscribe } from "../state.js";
import { formatNumber, formatCoord, timeAgo } from "../utils/format.js";
import { metricLevel } from "../utils/thresholds.js";
import { escapeHtml } from "../utils/dom.js";
import { DETAIL_PANEL_ALERT_COUNT } from "../config.js";

function metricTile(label, value, unit, key, showBar) {
  const level = metricLevel(key, value);
  const barHtml = showBar
    ? `<div class="progress-bar"><div class="progress-bar__fill progress-bar__fill--${level}" style="width:${Math.min(
        100,
        Math.max(0, value)
      )}%"></div></div>`
    : "";
  return `
    <div class="metric-tile">
      <div class="metric-tile__label">${label}</div>
      <div class="metric-tile__value">${formatNumber(value)}<span class="metric-tile__unit">${unit}</span></div>
      ${barHtml}
    </div>
  `;
}

export function initDetailPanel(headerMetricsRoot, alertsRoot) {
  function render() {
    const vehicle = getSelectedVehicle();

    if (!vehicle) {
      headerMetricsRoot.innerHTML = `<div class="empty-state">Select a vehicle to view telemetry.</div>`;
      alertsRoot.innerHTML = "";
      return;
    }

    const { telemetry, location, alerts, status, name, lastUpdated } = vehicle;

    headerMetricsRoot.innerHTML = `
      <div class="detail-panel__header">
        <div>
          <div class="detail-panel__title">${escapeHtml(name)}</div>
          <div class="detail-panel__timestamp">Updated ${timeAgo(lastUpdated)} &middot; ${formatCoord(location.lat)}, ${formatCoord(location.lng)}</div>
        </div>
        <span class="badge badge--${status}">${status}</span>
      </div>

      <div class="metric-grid">
        ${metricTile("Speed", telemetry.speed, " km/h", "speed", false)}
        ${metricTile("Temperature", telemetry.temperature, "°C", "temperature", false)}
        ${metricTile("Battery", telemetry.battery, "%", "battery", true)}
        ${metricTile("Fuel", telemetry.fuel, "%", "fuel", true)}
      </div>
    `;

    alertsRoot.innerHTML = `
      <div class="detail-alerts__title">Status &amp; Alerts</div>
      ${
        alerts.length
          ? alerts
              .slice(0, DETAIL_PANEL_ALERT_COUNT)
              .map(
                (a) => `
            <div class="alert-item">
              <span class="status-dot status-dot--${a.severity}" aria-hidden="true"></span>
              <span class="sr-only">${a.severity}</span>
              <span class="alert-item__message">${escapeHtml(a.message)}</span>
              <span class="alert-item__time">${timeAgo(a.timestamp)}</span>
            </div>`
              )
              .join("")
          : `<div class="empty-state">No alerts for this vehicle.</div>`
      }
    `;
  }

  subscribe(render);
  render();

  return { render };
}
