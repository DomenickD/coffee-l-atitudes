import { test, expect } from "@playwright/test";

test.describe("Coffee Latitudes 2.0 — Headless Square Storefront E2E", () => {
  test("Pass 1 Home: Compact 3-CTA pointing hero, Why Coffee Latitudes, 3-slot Featured Offering, no Wholesale, prominent Newsletter & interactive map pin", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => consoleErrors.push(err.message));

    await page.goto("/");

    // 1. Compact hero with 3 pointing CTAs
    const hero = page.getByTestId("hero-pointing-stage");
    await expect(hero).toBeVisible();
    await expect(page.getByTestId("hero-owner-stage")).toBeVisible();

    const shopCta = page.getByTestId("hero-cta-shop-all-coffee");
    const pickupCta = page.getByTestId("hero-cta-order-local-pickup");
    const aboutCta = page.getByTestId("hero-cta-about-us");
    await expect(shopCta).toBeVisible();
    await expect(pickupCta).toBeVisible();
    await expect(aboutCta).toBeVisible();
    await expect(shopCta).toHaveAttribute("href", "/shop");
    await expect(pickupCta).toHaveAttribute("href", "/menu#pickup");
    await expect(aboutCta).toHaveAttribute("href", "/about");

    // On desktop 1440x900, hero height stays compact near/above the fold (< 760px)
    const viewport = page.viewportSize();
    if (viewport && viewport.width >= 1024) {
      const box = await hero.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.height).toBeLessThan(760);
    }

    // 2. "Why Coffee Latitudes" section present
    await expect(page.getByTestId("why-coffee-latitudes-section")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Why Coffee Latitudes" })
    ).toBeVisible();

    // 3. "This Month's Featured Offering" displays strictly 3 cards (Coffee Bag, Food Special, Drink)
    const featuredSection = page.getByTestId("monthly-featured-section");
    await expect(featuredSection).toBeVisible();
    await expect(
      featuredSection.getByRole("heading", {
        name: "This Month's Featured Offering",
      })
    ).toBeVisible();
    await expect(
      page.getByTestId("monthly-featured-grid").locator("article")
    ).toHaveCount(3);
    await expect(page.getByTestId("featured-slot-badge-coffee_bag")).toHaveText(
      "Coffee Bag"
    );
    await expect(
      page.getByTestId("featured-slot-badge-food_special")
    ).toHaveText("Food Special");
    await expect(page.getByTestId("featured-slot-badge-beverage")).toHaveText(
      "Drink"
    );

    // 4. Wholesale section removed from Home & wholesale link hidden in Footer by default
    await expect(page.locator("#wholesale")).toHaveCount(0);
    await expect(page.getByTestId("footer-wholesale-link")).toHaveCount(0);

    // 5. Prominent on-page Newsletter Signup band validates & submits
    const newsletterSection = page.getByTestId("home-newsletter-section");
    await expect(newsletterSection).toBeVisible();
    await page.getByTestId("home-newsletter-input").fill("not-an-email");
    await page.getByTestId("home-newsletter-submit").click();
    await expect(page.getByTestId("home-newsletter-message")).toContainText(
      /valid email/i
    );

    await page.getByTestId("home-newsletter-input").fill("olga@coffeelatitudes.com");
    await page.getByTestId("home-newsletter-submit").click();
    await expect(page.getByTestId("home-newsletter-message")).toContainText(
      /Welcome/i
    );

    // 6. Interactive map pin on Home navigates directly to matching Origin page
    const homePin = page.getByTestId("home-map-pin-nicaragua-josefina-mario");
    await expect(homePin).toBeVisible();
    await homePin.click();
    await expect(page).toHaveURL(/\/origins\/nicaragua-josefina-mario/);
    await expect(page.getByTestId("origin-story-body")).toBeVisible();

    // 7. Hero "About Us" button resolves to /about without 404
    await page.goto("/");
    await page.getByTestId("hero-cta-about-us").click();
    await expect(page).toHaveURL(/\/about/);
    await expect(
      page.getByRole("heading", { name: /Meet James & Olga/i })
    ).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test("Pass 1 Mobile Audit (375x812): Zero horizontal overflow, smooth nav drawer & >= 16px mobile inputs across all routes", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => consoleErrors.push(err.message));

    await page.setViewportSize({ width: 375, height: 812 });

    const routes = [
      "/",
      "/menu",
      "/shop",
      "/origins",
      "/origins/nicaragua-josefina-mario",
      "/about",
      "/events",
    ];

    for (const route of routes) {
      await page.goto(route);
      await page.waitForLoadState("networkidle");

      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(
        overflow.scrollWidth,
        `Horizontal overflow detected on ${route}: scrollWidth=${overflow.scrollWidth}, innerWidth=${overflow.innerWidth}`
      ).toBeLessThanOrEqual(overflow.innerWidth);
    }

    // Verify mobile nav drawer opens, has >= 44px tap targets, and closes on outside tap
    await page.goto("/");
    const toggle = page.getByTestId("mobile-menu-toggle");
    await expect(toggle).toBeVisible();
    const toggleBox = await toggle.boundingBox();
    expect(toggleBox!.width).toBeGreaterThanOrEqual(44);
    expect(toggleBox!.height).toBeGreaterThanOrEqual(44);

    await toggle.click();
    const mobileNav = page.getByTestId("mobile-nav");
    await expect(mobileNav).toBeVisible();

    const firstNavLinkBox = await mobileNav.locator("a").first().boundingBox();
    expect(firstNavLinkBox!.height).toBeGreaterThanOrEqual(44);

    // Click dimmed backdrop outside nav to close
    await page.getByTestId("mobile-nav-backdrop").click({ position: { x: 180, y: 400 } });
    await expect(mobileNav).toBeHidden();

    // Verify newsletter & shop inputs use >= 16px font-size to prevent iOS auto-zoom
    const homeInputFontSize = await page
      .getByTestId("home-newsletter-input")
      .evaluate((el) => parseFloat(window.getComputedStyle(el).fontSize));
    expect(homeInputFontSize).toBeGreaterThanOrEqual(16);

    await page.goto("/shop");
    const searchFontSize = await page
      .getByTestId("shop-search-input")
      .evaluate((el) => parseFloat(window.getComputedStyle(el).fontSize));
    expect(searchFontSize).toBeGreaterThanOrEqual(16);

    expect(consoleErrors).toEqual([]);
  });

  test("Phase 0: Solid dark header, real logo, clean footer without dev links, and single active nav", async ({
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

  test("Origins Map & Stories demo flow: Home -> Taste the Coffee Belt -> Jinotega pin -> Horseback story -> Bag -> Square Checkout", async ({
    page,
  }) => {
    // 1. Homepage has "Taste the Coffee Belt" section with featured stories
    await page.goto("/");
    const beltSection = page.getByTestId("taste-coffee-belt-section");
    await expect(beltSection).toBeVisible();
    await expect(
      page.getByTestId("home-featured-origin-nicaragua-josefina-mario")
    ).toBeVisible();
    await expect(
      page.getByTestId("home-featured-origin-ethiopia-wush-wush")
    ).toBeVisible();

    // 2. Explore all origins -> interactive map with pins & Tampa pin
    await page.getByTestId("home-explore-origins-btn").click();
    await expect(page).toHaveURL(/\/origins/);
    await expect(page.getByTestId("coffee-belt-map")).toBeVisible();
    await expect(page.getByTestId("tampa-roastery-pin")).toBeVisible();

    // 3. Click Jinotega pin -> opens Origin card & draws journey arc
    const jinotegaPin = page.getByTestId(
      "origin-pin-nicaragua-josefina-mario"
    );
    await expect(jinotegaPin).toBeVisible();
    await jinotegaPin.click();
    await expect(page.getByTestId("journey-arc")).toBeVisible();

    // Click "Read the Story" in visible card (desktop or mobile sheet)
    const readStoryLink = page
      .getByTestId("origin-card-read-story-nicaragua-josefina-mario")
      .locator("visible=true");
    await readStoryLink.click();

    // 4. Story page shows horseback story, mini-map, fact strip & working buy box
    await expect(page).toHaveURL(/\/origins\/nicaragua-josefina-mario/);
    await expect(page.getByTestId("origin-story-body")).toContainText(
      /horseback/i
    );
    await expect(page.getByTestId("mini-origin-map")).toBeVisible();

    // Required Grind Size blocks add to bag until selected
    await page.getByTestId("origin-buy-add-to-bag").click();
    await expect(page.getByTestId("origin-buy-error")).toContainText(
      /Grind Size/i
    );

    await page
      .getByTestId("origin-buy-grind-select")
      .selectOption("MOD_GRIND_WHOLE");
    await page.getByTestId("origin-buy-add-to-bag").click();

    const drawer = page.getByTestId("cart-drawer");
    await expect(drawer).toBeVisible();
    await expect(drawer).toContainText("Nicaragua Josefina & Mario");

    // 5. Complete checkout via Square demo flow
    await drawer.locator('input[name="customerName"]').fill("James Frank");
    await drawer
      .locator('input[name="customerEmail"]')
      .fill("james@coffeelatitudes.com");
    await page.getByTestId("checkout-submit").click();
    await expect(page).toHaveURL(/\/order\/confirmed\?orderId=/);
    await expect(page.getByTestId("demo-mode-banner")).toBeVisible();
  });

  test("Origins: Out-of-season origin has no cart link & product page displays Where It's From + Shop origin filter", async ({
    page,
  }) => {
    // Out-of-season origin (Flores Bajawa) shows Out of Season box and NO Add to Bag button
    await page.goto("/origins/indonesia-flores-bajawa");
    await expect(page.getByTestId("origin-out-of-season-box")).toBeVisible();
    await expect(page.getByTestId("origin-buy-add-to-bag")).toHaveCount(0);

    // Product page displays "Where it's from" mini-map and story link
    await page.goto("/shop/nicaragua-josefina-mario-yellows-2026");
    await expect(page.getByTestId("where-its-from-section")).toBeVisible();
    await expect(page.getByTestId("where-its-from-story-link")).toHaveAttribute(
      "href",
      "/origins/nicaragua-josefina-mario"
    );

    // Shop origin filter filters by country/continent
    await page.goto("/shop?category=bagged-coffee");
    await page.getByTestId("shop-origin-filter").selectOption("nicaragua");
    await expect(
      page.getByTestId("product-card-nicaragua-josefina-mario-yellows-2026")
    ).toBeVisible();
  });
});
