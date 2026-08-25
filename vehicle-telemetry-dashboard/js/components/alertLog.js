// Fleet-wide alert feed (bottom strip), collapsible, newest first

import { getState, selectVehicle, subscribe } from "../state.js";
import { timeAgo } from "../utils/format.js";
import { escapeHtml, delegate } from "../utils/dom.js";
import { ALERT_LOG_VISIBLE_COUNT } from "../config.js";

export function initAlertLog(root) {
  root.innerHTML = `
    <div class="alert-log__header" data-toggle>
      <span>Alerts &amp; Event Log</span>
      <span data-count>0 events</span>
    </div>
    <div class="alert-log__list" data-list aria-live="polite" aria-label="Fleet alerts"></div>
  `;

  const listEl = root.querySelector("[data-list]");
  const countEl = root.querySelector("[data-count]");
  const header = root.querySelector("[data-toggle]");

  header.addEventListener("click", () => {
    listEl.classList.toggle("is-collapsed");
  });

  // Delegate once instead of re-attaching a listener to every row on every
  // render (previously caused unbounded listener growth over time).
  delegate(listEl, "[data-vehicle-id]", (row) => {
    selectVehicle(row.dataset.vehicleId);
  });

  let lastSignature = null;

  function render(state) {
    const allAlerts = state.vehicles
      .flatMap((v) => v.alerts)
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, ALERT_LOG_VISIBLE_COUNT);

    countEl.textContent = `${allAlerts.length} events`;

    // Skip the (relatively expensive) DOM rebuild when the visible alert
    // set hasn't actually changed since the last tick.
    const signature = allAlerts.map((a) => a.id).join(",");
    if (signature === lastSignature) return;
    lastSignature = signature;

    if (!allAlerts.length) {
      listEl.innerHTML = `<div class="empty-state">No alerts yet.</div>`;
      return;
    }

    listEl.innerHTML = allAlerts
      .map(
        (a) => `
      <div class="alert-log__row" data-vehicle-id="${a.vehicleId}">
        <span class="status-dot status-dot--${a.severity}" aria-hidden="true"></span>
        <span class="sr-only">${a.severity}</span>
        <span class="alert-log__vehicle">${escapeHtml(a.vehicleName)}</span>
        <span class="alert-log__message">${escapeHtml(a.message)}</span>
        <span class="alert-log__time">${timeAgo(a.timestamp)}</span>
      </div>`
      )
      .join("");
  }

  subscribe(render);
  render(getState());

  return { render };
}
