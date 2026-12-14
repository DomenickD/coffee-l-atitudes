import { test, expect } from "@playwright/test";

test("coffee finder matches notes, respects roast, resets and opens the product", async ({ page }) => {
  await page.goto("/shop", { waitUntil: "networkidle" });
  await page.getByText("Find your coffee by flavor").click();
  const finder = page.locator("#coffee-finder");
  await finder.getByRole("button", { name: "Chocolate" }).click();
  await finder.getByLabel("Roast preference").selectOption("Dark");
  await expect(finder.getByText(/Dark · From/)).toBeVisible();
  await finder.getByRole("button", { name: "Reset" }).click();
  await expect(finder.getByRole("link")).toHaveCount(0);
  await finder.getByRole("button", { name: "Chocolate" }).click();
  const link = finder.getByRole("link", { name: "View coffee" });
  const href = await link.getAttribute("href");
  await link.click();
  await expect(page).toHaveURL(href!);
});

test("standalone modules work in narrow cross-origin frames without site navigation", async ({ page, baseURL }) => {
  await page.setContent(["coffee", "origins", "hero", "newsletter"].map(name =>
    `<iframe title="${name}" width="320" height="700" src="${baseURL}/embed/${name}"></iframe>`
  ).join(""));
  for (const frame of page.frames().slice(1)) {
    await expect(frame.locator("main")).toBeVisible();
    await expect(frame.locator("header, footer")).toHaveCount(0);
    expect(await frame.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
  const coffee = page.frameLocator('[title="coffee"]');
  await coffee.getByRole("button", { name: "Chocolate" }).click();
  await expect(coffee.getByRole("link", { name: "View coffee" })).toHaveAttribute("target", "_blank");
  await expect(page.frameLocator('[title="hero"]').getByTestId("hero-cta-about-us")).toHaveAttribute("target", "_blank");
  await expect(page.frameLocator('[title="origins"]').getByTestId("home-map-pin-nicaragua-josefina-mario")).toHaveAttribute("target", "_blank");
  await expect(page.frameLocator('[title="newsletter"]').getByTestId("home-newsletter-input")).toBeVisible();
});

test("phone menu jumps straight to a category", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/menu", { waitUntil: "networkidle" });
  await page.getByLabel("Jump to menu section").selectOption("morning-bites");
  await expect(page.getByTestId("menu-section-morning-bites")).toBeInViewport();
});
