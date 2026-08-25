// Top bar: fleet title + live KPI chips

import { subscribe } from "../state.js";
import { formatNumber } from "../utils/format.js";

export function initTopBar(root) {
  root.innerHTML = `
    <div class="topbar__title">
      <span class="topbar__live-dot"></span>
      Fleet Telemetry Dashboard
    </div>
    <div class="topbar__kpis">
      <div class="kpi-chip"><div class="kpi-chip__value" data-kpi="total">0</div><div class="kpi-chip__label">Vehicles</div></div>
      <div class="kpi-chip"><div class="kpi-chip__value" data-kpi="alerts">0</div><div class="kpi-chip__label">Active Alerts</div></div>
      <div class="kpi-chip"><div class="kpi-chip__value" data-kpi="avgSpeed">0</div><div class="kpi-chip__label">Avg Speed</div></div>
      <div class="kpi-chip"><div class="kpi-chip__value" data-kpi="avgFuel">0</div><div class="kpi-chip__label">Avg Fuel</div></div>
    </div>
  `;

  const totalEl = root.querySelector('[data-kpi="total"]');
  const alertsEl = root.querySelector('[data-kpi="alerts"]');
  const avgSpeedEl = root.querySelector('[data-kpi="avgSpeed"]');
  const avgFuelEl = root.querySelector('[data-kpi="avgFuel"]');

  function render(state) {
    const vehicles = state.vehicles;
    const total = vehicles.length;
    const activeAlerts = vehicles.filter((v) => v.status === "warning" || v.status === "critical").length;
    const avgSpeed = total ? vehicles.reduce((sum, v) => sum + v.telemetry.speed, 0) / total : 0;
    const avgFuel = total ? vehicles.reduce((sum, v) => sum + v.telemetry.fuel, 0) / total : 0;

    totalEl.textContent = total;
    alertsEl.textContent = activeAlerts;
    avgSpeedEl.textContent = `${formatNumber(avgSpeed)} km/h`;
    avgFuelEl.textContent = `${formatNumber(avgFuel)}%`;
  }

  subscribe(render);
  render({ vehicles: [] });

  return { render };
}
