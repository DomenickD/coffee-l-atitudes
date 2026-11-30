import { describe, it, expect } from "vitest";
import crypto from "crypto";
import { NextRequest } from "next/server";
import {
  calculateOrderPricing,
  CheckoutValidationError,
  computeUnitPriceCents,
  PricingProductRecord,
  TAX_RATE,
} from "@/lib/pricing";
import { getActiveHotspotId } from "@/lib/hotspots";
import {
  getCafeMenuProducts,
  getCatalog,
  getProductBySlug,
  getShopProducts,
} from "@/lib/square/catalog";
import {
  buildValidatedSquareOrder,
  computeShippingCents,
} from "@/lib/square/orders";
import { verifySquareWebhookSignature } from "@/lib/square/webhook";
import {
  FLAT_SHIPPING_RATE_CENTS,
  FREE_SHIPPING_THRESHOLD_CENTS,
} from "@/lib/square/client";
import { POST as checkoutPost } from "@/app/api/checkout/route";
import { GET as productsGet } from "@/app/api/products/route";

const sampleCatalog = new Map<string, PricingProductRecord>([
  [
    "prod-cortado",
    {
      id: "prod-cortado",
      slug: "latitude-signature-cortado",
      name: "Latitude Signature Cortado",
      priceCents: 475,
      inStock: true,
      categorySlug: "cafe-menu",
      weightOptions: [],
      grindOptions: [],
      sizeOptions: ["4.5oz Classic", "6oz Oat Milk"],
    },
  ],
  [
    "prod-kona",
    {
      id: "prod-kona",
      slug: "hawaii-kona-reserve-bag",
      name: "19.6° N — Kona Volcanic Reserve",
      priceCents: 3400,
      inStock: true,
      categorySlug: "bagged-coffee",
      weightOptions: ["12oz", "16oz", "2lb"],
      grindOptions: [
        "Whole Bean",
        "Pour-Over (Medium-Fine)",
        "Drip (Medium)",
        "French Press (Coarse)",
        "Espresso (Fine)",
      ],
      sizeOptions: [],
    },
  ],
]);

describe("Legacy pricing helper & hero hotspots", () => {
  it("recalculates exact subtotal, tax, and total", () => {
    const result = calculateOrderPricing(
      [
        { productId: "prod-cortado", quantity: 2, sizeOption: "4.5oz Classic" },
        {
          productId: "prod-kona",
          quantity: 1,
          weightOption: "16oz",
          grindOption: "Pour-Over (Medium-Fine)",
        },
      ],
      sampleCatalog
    );
    const expectedKona16oz = computeUnitPriceCents(3400, "16oz");
    const expectedSubtotal = 475 * 2 + expectedKona16oz;
    expect(result.subtotalCents).toBe(expectedSubtotal);
    expect(result.taxCents).toBe(Math.round(expectedSubtotal * TAX_RATE));
  });

  it("maps hero loop timestamps (0-10s) to the 5 clockwise pointing hotspots deterministically", () => {
    expect(getActiveHotspotId(0.5)).toBe("order-pickup");
    expect(getActiveHotspotId(2.4)).toBe("cafe-menu");
    expect(getActiveHotspotId(4.9)).toBe("merch");
    expect(getActiveHotspotId(6.1)).toBe("learn-about-us");
    expect(getActiveHotspotId(9.2)).toBe("bagged-coffee");
    expect(getActiveHotspotId(10.5)).toBe("order-pickup");
  });
});

describe("Square Catalog & Inventory Normalization", () => {
  it("normalizes fixture Square catalog into shop products and grouped café sections", async () => {
    const { products, source } = await getCatalog();
    expect(source).toBe("fixture");
    expect(products.length).toBeGreaterThan(30);

    const shopProducts = await getShopProducts();
    expect(shopProducts.every((p) => p.category.slug !== "cafe-menu")).toBe(
      true
    );
    expect(
      shopProducts.some((p) => p.category.slug === "bagged-coffee")
    ).toBe(true);
    expect(
      shopProducts.some((p) => p.category.slug === "subscriptions")
    ).toBe(true);
    expect(shopProducts.some((p) => p.category.slug === "merch")).toBe(true);

    // Decaf detection via name match
    const decafProducts = shopProducts.filter((p) => p.roastLevel === "Decaf");
    expect(decafProducts.length).toBeGreaterThanOrEqual(2);
    expect(decafProducts.some((p) => p.name.includes("Peruvian Decaf"))).toBe(
      true
    );

    // Low stock and Sold out statuses from inventory counts
    expect(shopProducts.some((p) => p.inventoryStatus === "LOW_STOCK")).toBe(
      true
    );
    expect(shopProducts.some((p) => p.inventoryStatus === "SOLD_OUT")).toBe(
      true
    );

    // Café menu grouped into Square café sections
    const { sections } = await getCafeMenuProducts();
    const titles = sections.map((s) => s.title);
    expect(titles).toContain("Coffee & Tea Beverages");
    expect(titles).toContain("Cafe-Specials");
    expect(titles).toContain("Morning Bites");
    expect(titles).toContain("Afternoon Bites");
    expect(titles).toContain("Desserts");
  });

  it("attaches required Grind Size modifier list with the 4 standard grind options", async () => {
    const elJefe = await getProductBySlug("el-jefe-espresso");
    expect(elJefe).not.toBeNull();
    const grindList = elJefe!.modifierLists.find((m) =>
      m.name.toLowerCase().includes("grind")
    );
    expect(grindList).toBeDefined();
    expect(grindList!.required).toBe(true);
    expect(grindList!.modifiers.map((m) => m.name)).toEqual([
      "Whole Bean",
      "Coarse (French Press)",
      "Medium (Drip)",
      "Fine (Espresso)",
    ]);
  });
});

describe("Square Server-Side Order Validation & Checkout Rules", () => {
  it("applies free shipping at $55+ and $0 shipping for pickup", () => {
    expect(computeShippingCents(5499, "SHIPPING")).toBe(
      FLAT_SHIPPING_RATE_CENTS
    );
    expect(computeShippingCents(FREE_SHIPPING_THRESHOLD_CENTS, "SHIPPING")).toBe(
      0
    );
    expect(computeShippingCents(2100, "PICKUP")).toBe(0);
  });

  it("blocks bagged coffee checkout when required Grind Size modifier is missing", async () => {
    const { products } = await getCatalog();
    expect(() =>
      buildValidatedSquareOrder(
        [{ catalogObjectId: "VAR_EL_JEFE_12OZ", quantity: 1 }],
        products,
        {
          type: "SHIPPING",
          customerName: "James Frank",
          customerEmail: "james@coffeelatitudes.com",
        }
      )
    ).toThrow(/Grind Size/i);
  });

  it("blocks shipping when cart contains café pickup-only items", async () => {
    const { products } = await getCatalog();
    expect(() =>
      buildValidatedSquareOrder(
        [
          { catalogObjectId: "VAR_CORTADO_CLASSIC", quantity: 1 },
          {
            catalogObjectId: "VAR_EL_JEFE_12OZ",
            quantity: 1,
            modifierIds: ["MOD_GRIND_FINE"],
          },
        ],
        products,
        {
          type: "SHIPPING",
          customerName: "James Frank",
          customerEmail: "james@coffeelatitudes.com",
        }
      )
    ).toThrow(/Tampa Store Pickup/i);
  });

  it("rejects sold-out variations with 409 CheckoutValidationError", async () => {
    const { products } = await getCatalog();
    try {
      buildValidatedSquareOrder(
        [
          {
            catalogObjectId: "VAR_FLORES_12OZ",
            quantity: 1,
            modifierIds: ["MOD_GRIND_WHOLE"],
          },
        ],
        products,
        {
          type: "SHIPPING",
          customerName: "James Frank",
          customerEmail: "james@coffeelatitudes.com",
        }
      );
      expect.unreachable("Should have thrown for sold out item");
    } catch (err) {
      expect(err).toBeInstanceOf(CheckoutValidationError);
      expect((err as CheckoutValidationError).statusCode).toBe(409);
    }
  });

  it("verifies Square HMAC-SHA256 webhook signatures accurately", () => {
    const signatureKey = "test-webhook-signing-key";
    const notificationUrl =
      "https://www.coffeelatitudes.com/api/square/webhook";
    const rawBody = JSON.stringify({ type: "catalog.version.updated" });
    const validSig = crypto
      .createHmac("sha256", signatureKey)
      .update(`${notificationUrl}${rawBody}`, "utf8")
      .digest("base64");

    expect(
      verifySquareWebhookSignature({
        signatureKey,
        notificationUrl,
        rawBody,
        signatureHeader: validSig,
      })
    ).toBe(true);

    expect(
      verifySquareWebhookSignature({
        signatureKey,
        notificationUrl,
        rawBody,
        signatureHeader: "invalid-signature",
      })
    ).toBe(false);
  });
});

describe("Square API Route Handlers", () => {
  it("GET /api/products serves filtered Square catalog products", async () => {
    const req = new NextRequest(
      "http://localhost:3000/api/products?category=bagged-coffee&roast=dark"
    );
    const res = await productsGet(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.source).toBe("fixture");
    expect(json.products.length).toBeGreaterThan(0);
    expect(
      json.products.every((p: { roastLevel: string }) => p.roastLevel === "Dark")
    ).toBe(true);
  });

  it("POST /api/checkout ignores client totals, validates Grind Size, and returns /order/confirmed URL", async () => {
    const request = new NextRequest("http://localhost:3000/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: "James Frank",
        customerEmail: "james@coffeelatitudes.com",
        fulfillmentType: "SHIPPING",
        subtotalCents: 1, // malicious spoofed total — must be ignored
        items: [
          {
            catalogObjectId: "VAR_EL_JEFE_12OZ",
            quantity: 3, // $63.00 -> qualifies for free shipping over $55
            modifierIds: ["MOD_GRIND_FINE"],
          },
        ],
      }),
    });

    const response = await checkoutPost(request);
    const json = await response.json();

    expect(response.status).toBe(201);
    expect(json.mode).toBe("fixture");
    expect(json.subtotalCents).toBe(6300);
    expect(json.shippingCents).toBe(0);
    expect(json.taxCents).toBe(Math.round(6300 * TAX_RATE));
    expect(json.url).toContain("/order/confirmed?orderId=");
  });
});
