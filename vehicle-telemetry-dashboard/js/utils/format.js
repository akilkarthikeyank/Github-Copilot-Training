// Number/unit formatting + time-ago helpers

export function formatNumber(value, decimals = 0) {
  return Number(value).toFixed(decimals);
}

export function formatCoord(value) {
  return Number(value).toFixed(4);
}

export function timeAgo(timestamp) {
  const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (seconds < 5) return "just now";
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ago`;
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
