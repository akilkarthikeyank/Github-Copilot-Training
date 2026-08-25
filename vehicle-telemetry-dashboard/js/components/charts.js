// Trend charts: 4 persistent Chart.js line charts (speed, temperature,
// battery, fuel) fed from the selected vehicle's rolling history arrays.
// Charts are created once and updated in place (no destroy/recreate per tick).

import { getSelectedVehicle, subscribe } from "../state.js";

const METRICS = [
  { key: "speed", label: "Speed Trend", unit: "km/h", color: "#38bdf8" },
  { key: "temperature", label: "Temperature Trend", unit: "°C", color: "#f59e0b" },
  { key: "battery", label: "Battery Trend", unit: "%", color: "#2dd4bf" },
  { key: "fuel", label: "Fuel Trend", unit: "%", color: "#22c55e" },
];

export function initCharts(root) {
  root.innerHTML = METRICS.map(
    (m) => `
    <div class="chart-section">
      <div class="chart-section__title">${m.label}</div>
      <div class="chart-container"><canvas data-chart="${m.key}"></canvas></div>
    </div>`
  ).join("");

  const charts = {};

  METRICS.forEach((m) => {
    const canvas = root.querySelector(`[data-chart="${m.key}"]`);
    charts[m.key] = new Chart(canvas.getContext("2d"), {
      type: "line",
      data: {
        labels: [],
        datasets: [
          {
            data: [],
            borderColor: m.color,
            backgroundColor: `${m.color}22`,
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.3,
            fill: true,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: { legend: { display: false }, tooltip: { enabled: true } },
        scales: {
          x: { display: false },
          y: {
            display: true,
            grid: { color: "#232a38" },
            ticks: { color: "#6b7385", font: { size: 10 } },
          },
        },
      },
    });
  });

  let currentVehicleId = null;

  function render() {
    const vehicle = getSelectedVehicle();
    if (!vehicle) {
      Object.values(charts).forEach((chart) => {
        chart.data.labels = [];
        chart.data.datasets[0].data = [];
        chart.update("none");
      });
      currentVehicleId = null;
      return;
    }

    currentVehicleId = vehicle.id;

    METRICS.forEach((m) => {
      const series = vehicle.history[m.key];
      const chart = charts[m.key];
      chart.data.labels = series.map((p) => new Date(p.t).toLocaleTimeString());
      chart.data.datasets[0].data = series.map((p) => Math.round(p.v * 10) / 10);
      chart.update("none");
    });
  }

  subscribe(render);
  render();

  return { render };
}
