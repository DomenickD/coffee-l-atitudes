import { test, expect } from "@playwright/test";

test.describe("Coffee Latitudes 2.0 — Headless Square Storefront E2E", () => {
  test("Hero: 5 pointing owner images switch to match each of the 5 clock menu options", async ({
    page,
  }) => {
    await page.goto("/");

    const stage = page.getByTestId("hero-owner-stage");
    await expect(stage).toBeVisible();

    const clockMap = [
      { id: "order-pickup", clock: "10oclock" },
      { id: "cafe-menu", clock: "1oclock" },
      { id: "merch", clock: "4oclock" },
      { id: "learn-about-us", clock: "6oclock" },
      { id: "bagged-coffee", clock: "8oclock" },
    ];

    for (const item of clockMap) {
      const btn = page.getByTestId(`hero-hotspot-${item.id}`);
      await expect(btn).toBeVisible();
      await btn.focus();
      await expect(stage).toHaveAttribute("data-active-clock", item.clock);
      await expect(
        page.getByTestId(`hero-photo-${item.clock}`)
      ).toHaveAttribute("data-visible", "true");
    }
  });

  test("Phase 0: Solid dark header, real logo, clean footer without dev links, audio element, and single active nav", async ({
    page,
  }) => {
    await page.goto("/");

    // Header has solid dark background (bg-espresso-950 -> rgb(18, 13, 10))
    const header = page.getByTestId("site-header");
    await expect(header).toBeVisible();
    const bgColor = await header.evaluate(
      (el) => window.getComputedStyle(el).backgroundColor
    );
    expect(bgColor).toBe("rgb(18, 13, 10)");

    // Audio element exists in DOM
    await expect(page.getByTestId("ambient-audio-element")).toBeAttached();

    // Footer has no dev links and links address to Google Maps
    const footer = page.locator("footer#contact");
    await expect(footer).not.toContainText("Hotspot Calibrator");
    await expect(footer).not.toContainText("System Status");
    await expect(footer).not.toContainText("Brick Wall Stage");
    await expect(
      footer.locator('a[href*="google.com/maps"]')
    ).toBeVisible();

    // Single active nav state on /menu
    await page.goto("/menu");
    const activeDesktopLinks = page.locator(
      'nav[aria-label="Primary Navigation"] a[aria-current="page"]'
    );
    if (await page.locator('nav[aria-label="Primary Navigation"]').isVisible()) {
      await expect(activeDesktopLinks).toHaveCount(1);
      await expect(activeDesktopLinks.first()).toHaveText("MENU");
    }

    // About page uses /menu#pickup for Order Local Pick-Up
    await page.goto("/about");
    const pickupLinks = page.locator('a:has-text("Order Local Pick-Up")');
    const count = await pickupLinks.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      await expect(pickupLinks.nth(i)).toHaveAttribute("href", "/menu#pickup");
    }
  });

  test("Phase 0: Cart drawer closes on Escape and shows Shop Coffee / View Café Menu when empty", async ({
    page,
  }) => {
    await page.goto("/shop");
    await page.getByTestId("cart-open-button").click();

    const drawer = page.getByTestId("cart-drawer");
    await expect(drawer).toBeVisible();
    await expect(page.getByTestId("empty-cart-shop-coffee")).toBeVisible();
    await expect(page.getByTestId("empty-cart-view-menu")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
  });

  test("Phase 1 & 2: Shop deep links, product page required Grind Size, cart persistence & free-shipping bar", async ({
    page,
  }) => {
    // Deep link to dark roasts
    await page.goto("/shop?category=bagged-coffee&roast=dark");
    await expect(page.getByTestId("product-card-el-jefe-espresso")).toBeVisible();
    // Sold out item shows Sold Out badge
    await expect(
      page.getByTestId("sold-out-badge-flores-bajawa-volcanic")
    ).toBeVisible();

    // Navigate to Product Detail Page
    await page.goto("/shop/el-jefe-espresso");
    await expect(page.getByRole("heading", { name: "El-Jefe Espresso" })).toBeVisible();

    // Required Grind Size blocks add-to-bag until selected
    await page.getByTestId("detail-add-to-bag").click();
    await expect(page.getByTestId("detail-validation-error")).toContainText(
      /Grind Size/i
    );
    await expect(page.getByTestId("cart-drawer")).toBeHidden();

    // Select Fine (Espresso) grind and add to bag
    await page.getByTestId("detail-grind-MOD_GRIND_FINE").click();
    await page.getByTestId("detail-add-to-bag").click();

    const drawer = page.getByTestId("cart-drawer");
    await expect(drawer).toBeVisible();
    await expect(page.getByTestId("cart-subtotal")).toHaveText("$21.00");
    await expect(page.getByTestId("free-shipping-bar")).toContainText(
      "$34.00 away from FREE shipping"
    );

    // Cart survives page reload
    await page.reload();
    await expect(page.getByTestId("cart-badge")).toHaveText("1");
  });

  test("Phase 3 & 4: Café menu sections, mixed-cart pickup rule, and Square checkout confirmation", async ({
    page,
  }) => {
    await page.goto("/menu");
    await expect(
      page.getByTestId("menu-section-coffee-tea-beverages")
    ).toBeVisible();
    await expect(page.getByTestId("menu-section-morning-bites")).toBeVisible();
    await expect(page.getByTestId("download-pdf-menu-link")).toBeVisible();

    // Add a café drink
    await page.getByTestId("add-to-cart-latitude-signature-cortado").click();
    const drawer = page.getByTestId("cart-drawer");
    await expect(drawer).toBeVisible();

    // Trying to switch a café order to Shipping displays pickup-only guard
    await page.getByTestId("fulfillment-shipping").click();
    await expect(page.getByTestId("mixed-cart-warning")).toBeVisible();
    await expect(page.getByTestId("checkout-submit")).toBeDisabled();

    // Switch back to Tampa Store Pickup and complete checkout
    await page.getByTestId("fulfillment-pickup").click();
    await drawer.locator('input[name="customerName"]').fill("James Frank");
    await drawer
      .locator('input[name="customerEmail"]')
      .fill("james@coffeelatitudes.com");
    await page.getByTestId("checkout-submit").click();

    await expect(page).toHaveURL(/\/order\/confirmed\?orderId=/);
    await expect(page.getByTestId("order-confirmation")).toBeVisible();
    await expect(page.getByTestId("confirmed-fulfillment")).toContainText(
      /Tampa Store Pickup/i
    );
    await expect(page.getByTestId("confirmed-subtotal")).toHaveText("$4.75");
  });
});
