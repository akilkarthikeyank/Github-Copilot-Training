// Simulated live telemetry generator: bounded random drift + threshold alerts

import { classifyStatus, detectNewAlerts } from "../utils/thresholds.js";
import { clamp } from "../utils/format.js";
import {
  TICK_INTERVAL_MS,
  HISTORY_MAX_POINTS,
  MAX_ALERTS_PER_VEHICLE,
  TELEMETRY_BOUNDS,
  TELEMETRY_DRIFT,
} from "../config.js";

// Re-exported for backwards compatibility with existing importers.
export { TICK_INTERVAL_MS };

let alertIdCounter = 1;

function driftValue(current, key) {
  const [min, max] = TELEMETRY_BOUNDS[key];
  const delta = (Math.random() * 2 - 1) * TELEMETRY_DRIFT[key];
  return clamp(current + delta, min, max);
}

function driftLocation(vehicle) {
  // Move along a fixed circular patrol loop around the vehicle's seed point
  // instead of an unbounded random walk — guarantees it stays on the same
  // few blocks of land instead of ever drifting out over water.
  const route = vehicle.route;
  route.angle += route.angularSpeed;

  const latRad = (route.center.lat * Math.PI) / 180;
  vehicle.location.lat = route.center.lat + route.radius * Math.sin(route.angle);
  vehicle.location.lng =
    route.center.lng + (route.radius * Math.cos(route.angle)) / Math.cos(latRad);
}

function pushHistory(history, key, timestamp, value) {
  const series = history[key];
  series.push({ t: timestamp, v: value });
  if (series.length > HISTORY_MAX_POINTS) {
    series.shift();
  }
}

/** Advance the whole fleet by one simulated tick, mutating vehicles in place. */
export function tick(vehicles) {
  const now = Date.now();

  vehicles.forEach((vehicle) => {
    const prevTelemetry = { ...vehicle.telemetry };

    // Stopped/offline vehicles (fuel already at 0) stay parked, no drift.
    if (vehicle.status !== "offline") {
      driftLocation(vehicle);

      vehicle.telemetry.speed = driftValue(vehicle.telemetry.speed, "speed");
      vehicle.telemetry.temperature = driftValue(vehicle.telemetry.temperature, "temperature");
      vehicle.telemetry.battery = driftValue(vehicle.telemetry.battery, "battery");
      vehicle.telemetry.fuel = driftValue(vehicle.telemetry.fuel, "fuel");
    }

    Object.keys(vehicle.telemetry).forEach((key) => {
      pushHistory(vehicle.history, key, now, vehicle.telemetry[key]);
    });

    const newAlerts = detectNewAlerts(prevTelemetry, vehicle.telemetry);
    newAlerts.forEach((alert) => {
      vehicle.alerts.unshift({
        id: `alert-${alertIdCounter++}`,
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        severity: alert.severity,
        message: alert.message,
        timestamp: now,
      });
    });
    // Cap per-vehicle alert history so memory doesn't grow unbounded.
    if (vehicle.alerts.length > MAX_ALERTS_PER_VEHICLE) {
      vehicle.alerts.length = MAX_ALERTS_PER_VEHICLE;
    }

    vehicle.status = classifyStatus(vehicle.telemetry);
    vehicle.lastUpdated = now;
  });
}
