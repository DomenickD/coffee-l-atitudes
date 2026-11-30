import crypto from "crypto";
import { CheckoutValidationError, TAX_RATE } from "@/lib/pricing";
import {
  FLAT_SHIPPING_RATE_CENTS,
  FREE_SHIPPING_THRESHOLD_CENTS,
  getSquareLocationId,
  isSquareConfigured,
  squareFetch,
} from "./client";
import {
  CheckoutFulfillmentInput,
  NormalizedOrderLineItem,
  NormalizedProduct,
} from "./types";

export interface SquareCartItemRequest {
  productId?: string; // ITEM ID or slug
  catalogObjectId?: string; // ITEM_VARIATION ID
  quantity: number;
  modifierIds?: string[];
  grindOption?: string | null;
  notes?: string | null;
}

export interface ValidatedSquareOrder {
  items: NormalizedOrderLineItem[];
  subtotalCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  fulfillmentType: "PICKUP" | "SHIPPING";
  pickupTime: string | null;
  squareOrderPayload: Record<string, unknown>;
}

/**
 * Computes shipping cost using the 1.0 rule:
 * Free shipping on orders $55+ (5500 cents); $0 for store pickup.
 */
export function computeShippingCents(
  subtotalCents: number,
  fulfillmentType: "PICKUP" | "SHIPPING"
): number {
  if (fulfillmentType === "PICKUP") return 0;
  if (subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS) return 0;
  return FLAT_SHIPPING_RATE_CENTS;
}

/**
 * Validates every cart item server-side against the authoritative Square catalog.
 * Never trusts prices sent from the browser.
 * Enforces stock checks, required modifiers (Grind Size), and mixed-cart pickup rules.
 */
export function buildValidatedSquareOrder(
  requestedItems: SquareCartItemRequest[],
  catalogProducts: NormalizedProduct[],
  fulfillment: CheckoutFulfillmentInput
): ValidatedSquareOrder {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    throw new CheckoutValidationError("Your bag is empty.", 400);
  }

  const byItemId = new Map<string, NormalizedProduct>();
  const bySlug = new Map<string, NormalizedProduct>();
  const byVariationId = new Map<
    string,
    { product: NormalizedProduct; variationIndex: number }
  >();

  for (const product of catalogProducts) {
    byItemId.set(product.id, product);
    bySlug.set(product.slug, product);
    product.variations.forEach((v, idx) => {
      byVariationId.set(v.id, { product, variationIndex: idx });
    });
  }

  const lineItems: NormalizedOrderLineItem[] = [];
  let subtotalCents = 0;
  let hasCafeItems = false;

  for (const req of requestedItems) {
    if (
      !Number.isInteger(req.quantity) ||
      req.quantity < 1 ||
      req.quantity > 50
    ) {
      throw new CheckoutValidationError(
        `Invalid quantity (${req.quantity}). Must be between 1 and 50.`,
        400
      );
    }

    let product: NormalizedProduct | undefined;
    let variationIndex = 0;

    if (req.catalogObjectId && byVariationId.has(req.catalogObjectId)) {
      const hit = byVariationId.get(req.catalogObjectId)!;
      product = hit.product;
      variationIndex = hit.variationIndex;
    } else if (req.productId) {
      product = byItemId.get(req.productId) || bySlug.get(req.productId);
    }

    if (!product) {
      throw new CheckoutValidationError(
        `Product not found in catalog: ${req.catalogObjectId || req.productId || "unknown"}`,
        404
      );
    }

    const variation = product.variations[variationIndex];
    if (!variation) {
      throw new CheckoutValidationError(
        `Invalid product variation for ${product.name}.`,
        400
      );
    }

    if (variation.inventoryStatus === "SOLD_OUT") {
      throw new CheckoutValidationError(
        `${product.name} (${variation.name}) is currently sold out.`,
        409
      );
    }

    if (
      variation.stockQuantity !== null &&
      req.quantity > variation.stockQuantity
    ) {
      throw new CheckoutValidationError(
        `Only ${variation.stockQuantity} left in stock for ${product.name} (${variation.name}).`,
        409
      );
    }

    if (product.fulfillmentScope === "PICKUP_ONLY") {
      hasCafeItems = true;
    }

    // Validate modifiers against product modifier lists
    const requestedModIds = new Set(req.modifierIds || []);
    const resolvedModifiers: NormalizedOrderLineItem["modifiers"] = [];

    for (const list of product.modifierLists) {
      const chosenInList = list.modifiers.filter((m) => {
        if (requestedModIds.has(m.id)) return true;
        if (
          req.grindOption &&
          list.name.toLowerCase().includes("grind") &&
          m.name.toLowerCase() === req.grindOption.toLowerCase()
        ) {
          return true;
        }
        return false;
      });

      if (list.required && chosenInList.length === 0) {
        throw new CheckoutValidationError(
          `Please select a ${list.name} for ${product.name}.`,
          400
        );
      }

      if (list.selectionType === "SINGLE" && chosenInList.length > 1) {
        throw new CheckoutValidationError(
          `Only one ${list.name} option may be selected for ${product.name}.`,
          400
        );
      }

      for (const mod of chosenInList) {
        resolvedModifiers.push({
          id: mod.id,
          name: mod.name,
          listName: list.name,
          priceCents: mod.priceCents,
        });
      }
    }

    const modifierTotalCents = resolvedModifiers.reduce(
      (sum, m) => sum + m.priceCents,
      0
    );
    const unitPriceCents = variation.priceCents + modifierTotalCents;
    const lineTotalCents = unitPriceCents * req.quantity;
    subtotalCents += lineTotalCents;

    lineItems.push({
      catalogObjectId: variation.id,
      itemId: product.id,
      productSlug: product.slug,
      productName: product.name,
      variationName: variation.name,
      categorySlug: product.category.slug,
      modifiers: resolvedModifiers,
      unitPriceCents,
      quantity: req.quantity,
      lineTotalCents,
      notes: req.notes?.trim() ? req.notes.trim().slice(0, 240) : null,
    });
  }

  // Enforce mixed-cart pickup rule: café items cannot be shipped
  if (hasCafeItems && fulfillment.type === "SHIPPING") {
    throw new CheckoutValidationError(
      "Café menu drinks & bites are only available for Tampa Store Pickup. Switch fulfillment to Store Pickup or remove café items to ship bagged coffee.",
      400
    );
  }

  const shippingCents = computeShippingCents(subtotalCents, fulfillment.type);
  const taxCents = Math.round(subtotalCents * TAX_RATE);
  const totalCents = subtotalCents + shippingCents + taxCents;
  const pickupTime =
    fulfillment.type === "PICKUP"
      ? fulfillment.pickupTime?.trim() || "ASAP (~15 minutes)"
      : null;

  // Build authentic Square CreateOrder API payload
  const locationId = getSquareLocationId();
  const squareLineItems: Array<Record<string, unknown>> = lineItems.map(
    (item) => ({
      catalog_object_id: item.catalogObjectId,
      quantity: String(item.quantity),
      ...(item.modifiers.length > 0
        ? {
            modifiers: item.modifiers.map((m) => ({
              catalog_object_id: m.id,
            })),
          }
        : {}),
      ...(item.notes ? { note: item.notes } : {}),
    })
  );

  if (shippingCents > 0) {
    squareLineItems.push({
      name: "Standard Shipping (Free over $55)",
      quantity: "1",
      base_price_money: {
        amount: shippingCents,
        currency: "USD",
      },
    });
  }

  const squareFulfillments =
    fulfillment.type === "PICKUP"
      ? [
          {
            type: "PICKUP",
            state: "PROPOSED",
            pickup_details: {
              schedule_type: "ASAP",
              note: [
                pickupTime ? `Requested pickup: ${pickupTime}` : null,
                fulfillment.notes || null,
              ]
                .filter(Boolean)
                .join(" • "),
              recipient: {
                display_name: fulfillment.customerName,
                email_address: fulfillment.customerEmail,
                ...(fulfillment.customerPhone
                  ? { phone_number: fulfillment.customerPhone }
                  : {}),
              },
            },
          },
        ]
      : [
          {
            type: "SHIPMENT",
            state: "PROPOSED",
            shipment_details: {
              shipping_note: fulfillment.notes || undefined,
              recipient: {
                display_name: fulfillment.customerName,
                email_address: fulfillment.customerEmail,
                ...(fulfillment.customerPhone
                  ? { phone_number: fulfillment.customerPhone }
                  : {}),
              },
            },
          },
        ];

  const squareOrderPayload = {
    idempotency_key: crypto.randomUUID(),
    order: {
      location_id: locationId,
      line_items: squareLineItems,
      fulfillments: squareFulfillments,
      taxes: [
        {
          name: "FL Sales Tax (Est.)",
          percentage: String((TAX_RATE * 100).toFixed(2)),
          scope: "ORDER",
        },
      ],
    },
  };

  return {
    items: lineItems,
    subtotalCents,
    shippingCents,
    taxCents,
    totalCents,
    fulfillmentType: fulfillment.type,
    pickupTime,
    squareOrderPayload,
  };
}

export async function createSquareOrder(
  validated: ValidatedSquareOrder
): Promise<{ squareOrderId: string }> {
  if (!isSquareConfigured()) {
    const id = `SQ_FIXTURE_${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
    return { squareOrderId: id };
  }

  const res = await squareFetch<{ order?: { id: string } }>("/v2/orders", {
    method: "POST",
    body: validated.squareOrderPayload,
  });

  if (!res.order?.id) {
    throw new Error("Square Orders API did not return an order ID.");
  }

  return { squareOrderId: res.order.id };
}
