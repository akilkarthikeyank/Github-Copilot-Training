// Shared threshold constants + status classification logic

export const THRESHOLDS = {
  fuel: { warning: 25, critical: 10 }, // % — lower is worse
  temperature: { warning: 95, critical: 108 }, // °C — higher is worse
  battery: { warning: 30, critical: 15 }, // % — lower is worse
  speed: { warning: 110, critical: 130 }, // km/h — higher is worse
};

// Metrics where a *lower* value is worse (everything else: higher is worse).
const LOWER_IS_WORSE = new Set(["fuel", "battery"]);

/**
 * Classify a single metric's value against its threshold config.
 * This is the single source of truth for per-metric status — used by both
 * `classifyStatus`/`detectNewAlerts` below and by UI components (e.g. the
 * detail panel metric tiles) so the logic never has to be re-implemented.
 * Returns "critical" | "warning" | "ok".
 */
export function metricLevel(key, value) {
  const t = THRESHOLDS[key];
  if (!t) return "ok";
  return classifyMetric(value, LOWER_IS_WORSE.has(key) ? "lte" : "gte", t.warning, t.critical);
}

/**
 * Classify a vehicle's overall status from its telemetry snapshot.
 * Returns "critical" | "warning" | "ok".
 */
export function classifyStatus(telemetry) {
  const levels = Object.keys(telemetry).map((key) => metricLevel(key, telemetry[key]));
  if (levels.includes("critical")) return "critical";
  if (levels.includes("warning")) return "warning";
  return "ok";
}

/**
 * Given previous and next telemetry, return a list of newly-triggered
 * alert messages (only fires on a state transition, not every tick).
 */
export function detectNewAlerts(prevTelemetry, nextTelemetry) {
  const alerts = [];

  const crossed = (key, compare, warnLevel, critLevel, label, unit) => {
    const prevLevel = classifyMetric(prevTelemetry[key], compare, warnLevel, critLevel);
    const nextLevel = classifyMetric(nextTelemetry[key], compare, warnLevel, critLevel);
    if (nextLevel !== "ok" && nextLevel !== prevLevel) {
      alerts.push({
        severity: nextLevel,
        message: `${label} ${compare === "lte" ? "below" : "above"} ${
          nextLevel === "critical" ? critLevel : warnLevel
        }${unit} (${Math.round(nextTelemetry[key])}${unit})`,
      });
    }
  };

  crossed("fuel", "lte", THRESHOLDS.fuel.warning, THRESHOLDS.fuel.critical, "Fuel", "%");
  crossed("temperature", "gte", THRESHOLDS.temperature.warning, THRESHOLDS.temperature.critical, "Engine temp", "°C");
  crossed("battery", "lte", THRESHOLDS.battery.warning, THRESHOLDS.battery.critical, "Battery", "%");
  crossed("speed", "gte", THRESHOLDS.speed.warning, THRESHOLDS.speed.critical, "Speed", " km/h");

  return alerts;
}

function classifyMetric(value, compare, warnLevel, critLevel) {
  if (compare === "lte") {
    if (value <= critLevel) return "critical";
    if (value <= warnLevel) return "warning";
    return "ok";
  }
  if (value >= critLevel) return "critical";
  if (value >= warnLevel) return "warning";
  return "ok";
}
