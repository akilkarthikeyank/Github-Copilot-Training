import { expect, test } from "@playwright/test";

test.describe("Fleet telemetry dashboard", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("TC-001 | page title is correct", async ({ page }) => {
    await expect(page).toHaveTitle(/Fleet Telemetry Dashboard/i);
  });

  test("TC-002 | main layout panels are visible", async ({ page }) => {
    await expect(page.locator("#topbar")).toBeVisible();
    await expect(page.locator("#vehicle-list")).toBeVisible();
    await expect(page.locator("#map")).toBeVisible();
    await expect(page.locator("#detail-panel")).toBeVisible();
    await expect(page.locator("#alert-log")).toBeVisible();
  });

  test("TC-003 | top bar KPI labels are rendered", async ({ page }) => {
    await expect(page.locator(".kpi-chip__label", { hasText: "Vehicles" })).toBeVisible();
    await expect(page.locator(".kpi-chip__label", { hasText: "Active Alerts" })).toBeVisible();
    await expect(page.locator(".kpi-chip__label", { hasText: "Avg Speed" })).toBeVisible();
    await expect(page.locator(".kpi-chip__label", { hasText: "Avg Fuel" })).toBeVisible();
  });

  test("TC-004 | seeded vehicle count is six", async ({ page }) => {
    await expect(page.locator("[data-vehicle-id]")).toHaveCount(6);
  });

  test("TC-005 | one vehicle card is selected by default", async ({ page }) => {
    await expect(page.locator(".vehicle-card--selected")).toHaveCount(1);
  });

  test("TC-006 | selected vehicle matches detail panel title", async ({ page }) => {
    const selectedCardName = (await page.locator(".vehicle-card--selected .vehicle-card__name").textContent())?.trim();
    await expect(page.locator(".detail-panel__title")).toHaveText(selectedCardName || "");
  });

  test("TC-007 | search by vehicle name filters list", async ({ page }) => {
    await page.locator("[data-search]").fill("truck 01");
    await expect(page.locator("[data-vehicle-id]")).toHaveCount(1);
    await expect(page.locator(".vehicle-card__name")).toHaveText("Truck 01");
  });

  test("TC-008 | search by status filters list", async ({ page }) => {
    await page.locator("[data-search]").fill("critical");
    await expect(page.locator("[data-vehicle-id]")).toHaveCount(1);
  });

  test("TC-009 | unmatched search shows empty-state", async ({ page }) => {
    await page.locator("[data-search]").fill("does-not-exist-xyz");
    await expect(page.locator("#vehicle-list .empty-state")).toContainText("No vehicles match");
  });

  test("TC-010 | clearing search restores full list", async ({ page }) => {
    const search = page.locator("[data-search]");
    await search.fill("truck");
    await search.clear();
    await expect(page.locator("[data-vehicle-id]")).toHaveCount(6);
  });

  test("TC-011 | click on a vehicle updates detail panel", async ({ page }) => {
    await page.locator('[data-vehicle-id="veh-004"]').click();
    await expect(page.locator(".vehicle-card--selected .vehicle-card__name")).toHaveText("Truck 04");
    await expect(page.locator(".detail-panel__title")).toHaveText("Truck 04");
  });

  test("TC-012 | Enter key selects a vehicle", async ({ page }) => {
    const target = page.locator('[data-vehicle-id="veh-005"]');
    await target.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".detail-panel__title")).toHaveText("Van 05");
  });

  test("TC-013 | Space key selects a vehicle", async ({ page }) => {
    const target = page.locator('[data-vehicle-id="veh-006"]');
    await target.focus();
    await page.keyboard.press(" ");
    await expect(page.locator(".detail-panel__title")).toHaveText("Truck 06");
  });

  test("TC-014 | map container and markers are rendered", async ({ page }) => {
    await expect(page.locator("#map")).toBeVisible();
    await expect(page.locator("#map.leaflet-container")).toBeVisible();
    await expect(page.locator(".leaflet-marker-icon.vehicle-marker")).toHaveCount(6);
  });

  test("TC-015 | trend charts render four canvases", async ({ page }) => {
    await expect(page.locator("#detail-charts canvas")).toHaveCount(4);
  });

  test("TC-016 | detail metric tiles render core telemetry", async ({ page }) => {
    await expect(page.locator(".metric-tile")).toHaveCount(4);
    await expect(page.locator(".metric-tile__label", { hasText: "Speed" })).toBeVisible();
    await expect(page.locator(".metric-tile__label", { hasText: "Temperature" })).toBeVisible();
    await expect(page.locator(".metric-tile__label", { hasText: "Battery" })).toBeVisible();
    await expect(page.locator(".metric-tile__label", { hasText: "Fuel" })).toBeVisible();
  });

  test("TC-017 | fuel progress bar width is bounded", async ({ page }) => {
    const styleValue = (await page.locator(".metric-tile", { hasText: "Fuel" }).locator(".progress-bar__fill").getAttribute("style")) || "";
    const match = styleValue.match(/width:\s*([0-9.]+)%/i);
    expect(match).not.toBeNull();
    const width = Number(match?.[1] || 0);
    expect(width).toBeGreaterThanOrEqual(0);
    expect(width).toBeLessThanOrEqual(100);
  });

  test("TC-018 | alert log is collapsible", async ({ page }) => {
    const header = page.locator("#alert-log [data-toggle]");
    const list = page.locator("#alert-log [data-list]");
    await expect(header).toContainText("Alerts & Event Log");
    await header.click();
    await expect(list).toHaveClass(/is-collapsed/);
    await header.click();
    await expect(list).not.toHaveClass(/is-collapsed/);
  });

  test("TC-019 | speed value changes over live ticks", async ({ page }) => {
    const speedValue = page.locator(".metric-tile", { hasText: "Speed" }).locator(".metric-tile__value");
    const initial = await speedValue.textContent();

    await expect
      .poll(
        async () => ((await speedValue.textContent()) || "").trim() !== (initial || "").trim(),
        { timeout: 12_000, intervals: [1_000] }
      )
      .toBe(true);
  });

  test("TC-020 | selected vehicle location text changes over live ticks", async ({ page }) => {
    const timestampLine = page.locator(".detail-panel__timestamp");
    const initial = ((await timestampLine.textContent()) || "").trim();

    await expect
      .poll(async () => ((await timestampLine.textContent()) || "").trim() !== initial, {
        timeout: 12_000,
        intervals: [1_000],
      })
      .toBe(true);
  });
});
