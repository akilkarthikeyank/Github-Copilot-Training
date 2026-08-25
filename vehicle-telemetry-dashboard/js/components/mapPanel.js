// Interactive map: dark-themed Leaflet map with status-colored vehicle markers

import { getState, selectVehicle, subscribe } from "../state.js";

const STATUS_COLORS = {
  ok: "#22c55e",
  warning: "#f59e0b",
  critical: "#ef4444",
  offline: "#6b7385",
};

function makeIcon(status) {
  const color = STATUS_COLORS[status] || STATUS_COLORS.offline;
  return L.divIcon({
    className: "vehicle-marker",
    html: `<span style="display:block;width:14px;height:14px;border-radius:50%;background:${color};border:2px solid #0b0e14;box-shadow:0 0 0 2px ${color}55;"></span>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });
}

export function initMapPanel(mapElId) {
  const map = L.map(mapElId, { zoomControl: true }).setView([37.78, -122.42], 12);

  // Dark basemap (CARTO dark-matter, free tiles, attribution required).
  L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
    attribution: '&copy; <a href="https://carto.com/attributions">CARTO</a> &copy; OpenStreetMap contributors',
    subdomains: "abcd",
    maxZoom: 19,
  }).addTo(map);

  const markers = new Map(); // vehicleId -> L.Marker

  function render(state) {
    const { vehicles, selectedVehicleId } = state;

    vehicles.forEach((vehicle) => {
      const latLng = [vehicle.location.lat, vehicle.location.lng];
      let marker = markers.get(vehicle.id);

      if (!marker) {
        marker = L.marker(latLng, { icon: makeIcon(vehicle.status) })
          .addTo(map)
          .bindPopup("");
        marker.on("click", () => selectVehicle(vehicle.id));
        markers.set(vehicle.id, marker);
      } else {
        marker.setLatLng(latLng);
        marker.setIcon(makeIcon(vehicle.status));
      }

      marker.setPopupContent(
        `<strong>${vehicle.name}</strong><br/>${Math.round(vehicle.telemetry.speed)} km/h &middot; ${Math.round(
          vehicle.telemetry.fuel
        )}% fuel`
      );

      if (vehicle.id === selectedVehicleId) {
        marker.getElement()?.classList.add("vehicle-marker--selected");
      } else {
        marker.getElement()?.classList.remove("vehicle-marker--selected");
      }
    });
  }

  let lastSelectedId = null;
  function panToSelection(state) {
    const selected = state.vehicles.find((v) => v.id === state.selectedVehicleId);
    if (selected && state.selectedVehicleId !== lastSelectedId) {
      lastSelectedId = state.selectedVehicleId;
      map.panTo([selected.location.lat, selected.location.lng]);
      markers.get(selected.id)?.openPopup();
    }
  }

  subscribe((state) => {
    render(state);
    panToSelection(state);
  });
  render(getState());

  // Fit bounds to seed fleet on first load.
  const initial = getState().vehicles;
  if (initial.length) {
    const bounds = L.latLngBounds(initial.map((v) => [v.location.lat, v.location.lng]));
    map.fitBounds(bounds.pad(0.3));
  }

  return { map };
}
