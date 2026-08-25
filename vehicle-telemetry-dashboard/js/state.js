// Minimal pub/sub state store (no framework)

const state = {
  vehicles: [],
  selectedVehicleId: null,
};

const listeners = new Set();

export function initState(vehicles) {
  state.vehicles = vehicles;
  state.selectedVehicleId = vehicles.length ? vehicles[0].id : null;
}

export function getState() {
  return state;
}

export function getSelectedVehicle() {
  return state.vehicles.find((v) => v.id === state.selectedVehicleId) || null;
}

export function selectVehicle(vehicleId) {
  state.selectedVehicleId = vehicleId;
  notify();
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function notify() {
  listeners.forEach((listener) => listener(state));
}
