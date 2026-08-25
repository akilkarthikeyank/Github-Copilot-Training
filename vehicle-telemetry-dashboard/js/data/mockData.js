// Seed data for the mock fleet.
// Coordinates are all inland (central San Francisco street grid), well clear
// of the bay/ocean waterfront, so the small patrol-loop routes below never
// send a vehicle over water.

import { classifyStatus } from "../utils/thresholds.js";

const SEED_VEHICLES = [
  { id: "veh-001", name: "Truck 01", lat: 37.7749, lng: -122.4194, speed: 62, temperature: 78, battery: 91, fuel: 64 },
  { id: "veh-002", name: "Truck 02", lat: 37.7793, lng: -122.4193, speed: 45, temperature: 82, battery: 76, fuel: 22 },
  { id: "veh-003", name: "Van 03", lat: 37.7599, lng: -122.4148, speed: 0, temperature: 65, battery: 58, fuel: 8 },
  { id: "veh-004", name: "Truck 04", lat: 37.7749, lng: -122.4477, speed: 98, temperature: 101, battery: 40, fuel: 55 },
  { id: "veh-005", name: "Van 05", lat: 37.7852, lng: -122.4324, speed: 30, temperature: 71, battery: 88, fuel: 71 },
  { id: "veh-006", name: "Truck 06", lat: 37.7679, lng: -122.4293, speed: 55, temperature: 74, battery: 95, fuel: 90 },
];

/** Build a fresh, independent seed fleet (safe to call multiple times). */
export function createSeedVehicles() {
  const now = Date.now();

  return SEED_VEHICLES.map((seed) => {
    const telemetry = {
      speed: seed.speed,
      temperature: seed.temperature,
      battery: seed.battery,
      fuel: seed.fuel,
    };

    return {
      id: seed.id,
      name: seed.name,
      status: classifyStatus(telemetry),
      location: { lat: seed.lat, lng: seed.lng },
      // Each vehicle patrols a small closed loop (roughly a few city blocks)
      // centered on its seed point, so it keeps circling nearby streets
      // instead of randomly wandering off the map (e.g. into the bay).
      route: {
        center: { lat: seed.lat, lng: seed.lng },
        radius: 0.0025 + Math.random() * 0.0015, // ~250-400m
        angle: Math.random() * Math.PI * 2,
        angularSpeed: (Math.random() > 0.5 ? 1 : -1) * (0.05 + Math.random() * 0.05),
      },
      telemetry,
      history: {
        speed: [{ t: now, v: telemetry.speed }],
        temperature: [{ t: now, v: telemetry.temperature }],
        battery: [{ t: now, v: telemetry.battery }],
        fuel: [{ t: now, v: telemetry.fuel }],
      },
      alerts: [],
      lastUpdated: now,
    };
  });
}

