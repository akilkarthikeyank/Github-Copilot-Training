// Small DOM safety/helper utilities shared across components.

/** Escape a value for safe interpolation into an HTML string. */
export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}

/**
 * Attach a single delegated click listener on `root` that fires `handler`
 * whenever a click originates from within an element matching `selector`.
 * Avoids re-attaching per-row listeners on every render.
 */
export function delegate(root, selector, handler) {
  root.addEventListener("click", (event) => {
    const target = event.target.closest(selector);
    if (target && root.contains(target)) {
      handler(target, event);
    }
  });
}
