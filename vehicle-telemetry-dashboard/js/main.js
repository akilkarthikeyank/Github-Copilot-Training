// App entry point: seed data, init state, mount components, start ticker

import { initState, notify, getState } from "./state.js";
import { createSeedVehicles } from "./data/mockData.js";
import { tick } from "./data/mockGenerator.js";
import { TICK_INTERVAL_MS } from "./config.js";

import { initTopBar } from "./components/topBar.js";
import { initVehicleList } from "./components/vehicleList.js";
import { initMapPanel } from "./components/mapPanel.js";
import { initDetailPanel } from "./components/detailPanel.js";
import { initCharts } from "./components/charts.js";
import { initAlertLog } from "./components/alertLog.js";

let tickerId = null;

function requireElement(id) {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Required element #${id} was not found in the DOM.`);
  return el;
}

function main() {
  // Guard against accidental double-initialization (e.g. a stray second
  // call to main()), which would otherwise start a duplicate ticker and
  // duplicate state subscriptions.
  if (tickerId !== null) return;

  try {
    const vehicles = createSeedVehicles();
    initState(vehicles);

    initTopBar(requireElement("topbar"));
    initVehicleList(requireElement("vehicle-list"));
    initDetailPanel(requireElement("detail-header-metrics"), requireElement("detail-alerts"));
    initAlertLog(requireElement("alert-log"));

    try {
      initMapPanel("map");
    } catch (err) {
      console.error("Map panel failed to initialize (Leaflet unavailable?):", err);
    }

    try {
      initCharts(requireElement("detail-charts"));
    } catch (err) {
      console.error("Charts failed to initialize (Chart.js unavailable?):", err);
    }

    tickerId = setInterval(() => {
      tick(getState().vehicles);
      notify();
    }, TICK_INTERVAL_MS);
  } catch (err) {
    console.error("Fleet dashboard failed to start:", err);
    const app = document.querySelector(".app");
    if (app) {
      app.innerHTML = `<div class="empty-state">Dashboard failed to load. See console for details.</div>`;
    }
  }
}

document.addEventListener("DOMContentLoaded", main);
