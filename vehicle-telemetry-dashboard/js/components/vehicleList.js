// Sidebar: searchable/filterable vehicle list with selection

import { getState, selectVehicle, subscribe } from "../state.js";
import { formatNumber } from "../utils/format.js";
import { escapeHtml, delegate } from "../utils/dom.js";

export function initVehicleList(root) {
  root.innerHTML = `
    <input type="text" class="vehicle-list__search" placeholder="Search vehicles..." data-search />
    <div data-list></div>
  `;

  const searchInput = root.querySelector("[data-search]");
  const listEl = root.querySelector("[data-list]");

  let filterText = "";

  function render(state) {
    const { vehicles, selectedVehicleId } = state;
    const filtered = vehicles.filter(
      (v) =>
        v.name.toLowerCase().includes(filterText) ||
        v.status.toLowerCase().includes(filterText)
    );

    if (!filtered.length) {
      listEl.innerHTML = `<div class="empty-state">No vehicles match "${escapeHtml(filterText)}"</div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map(
        (v) => `
        <div class="vehicle-card ${v.id === selectedVehicleId ? "vehicle-card--selected" : ""}"
             data-vehicle-id="${v.id}" tabindex="0" role="button"
             aria-pressed="${v.id === selectedVehicleId}"
             aria-label="Select vehicle ${escapeHtml(v.name)}, status ${v.status}">
          <span class="status-dot status-dot--${v.status}" aria-hidden="true"></span>
          <div class="vehicle-card__info">
            <div class="vehicle-card__name">${escapeHtml(v.name)}</div>
            <div class="vehicle-card__meta">${formatNumber(v.telemetry.speed)} km/h &middot; ${formatNumber(v.telemetry.fuel)}% fuel</div>
          </div>
        </div>`
      )
      .join("");
  }

  // Delegate click/keyboard handling once instead of re-attaching listeners
  // to every card on every render (previously caused listener growth).
  delegate(listEl, "[data-vehicle-id]", (card) => {
    selectVehicle(card.dataset.vehicleId);
  });

  listEl.addEventListener("keydown", (e) => {
    const card = e.target.closest("[data-vehicle-id]");
    if (!card) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      selectVehicle(card.dataset.vehicleId);
    }
  });

  searchInput.addEventListener("input", (e) => {
    filterText = e.target.value.trim().toLowerCase();
    render(getState());
  });

  subscribe(render);
  render(getState());

  return { render };
}
