import crypto from "crypto";
import {
  getSquareEnvironment,
  isSquareConfigured,
  squareFetch,
  STORE_ADDRESS,
} from "./client";
import { ValidatedSquareOrder } from "./orders";
import { CheckoutFulfillmentInput, ConfirmedOrderRecord } from "./types";

// In-memory store for fixture-mode orders (persists across server route calls in dev/preview)
const globalForOrders = globalThis as unknown as {
  __squareFixtureOrders?: Map<string, ConfirmedOrderRecord>;
};

const fixtureOrders =
  globalForOrders.__squareFixtureOrders ||
  new Map<string, ConfirmedOrderRecord>();

if (!globalForOrders.__squareFixtureOrders) {
  globalForOrders.__squareFixtureOrders = fixtureOrders;
}

export function generateOrderNumber(): string {
  const stamp = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `CL-${stamp}-${suffix}`;
}

export function saveFixtureOrder(record: ConfirmedOrderRecord): void {
  fixtureOrders.set(record.orderId, record);
}

export function getFixtureOrder(orderId: string): ConfirmedOrderRecord | null {
  return fixtureOrders.get(orderId) || null;
}

/**
 * Creates a Square Hosted Checkout payment link via POST /v2/online-checkout/payment-links.
 * When Square credentials are absent, creates a local fixture-mode order confirmation
 * so the full UI and redirect flow can be verified without real credentials.
 */
export async function createSquareCheckoutLink(params: {
  validated: ValidatedSquareOrder;
  fulfillment: CheckoutFulfillmentInput;
  origin: string;
}): Promise<{
  checkoutUrl: string;
  order: ConfirmedOrderRecord;
}> {
  const { validated, fulfillment, origin } = params;
  const orderNumber = generateOrderNumber();

  if (isSquareConfigured()) {
    const env = getSquareEnvironment();
    const preRef = crypto.randomBytes(8).toString("hex");
    const redirectUrl = `${origin}/order/confirmed?ref=${encodeURIComponent(preRef)}`;

    const payload = {
      idempotency_key: crypto.randomUUID(),
      order: validated.squareOrderPayload.order,
      checkout_options: {
        redirect_url: redirectUrl,
        ask_for_shipping_address: validated.fulfillmentType === "SHIPPING",
      },
      pre_populated_data: {
        buyer_email: fulfillment.customerEmail,
        ...(fulfillment.customerPhone
          ? { buyer_phone_number: fulfillment.customerPhone }
          : {}),
      },
    };

    const res = await squareFetch<{
      payment_link?: {
        id: string;
        url: string;
        long_url?: string;
        order_id: string;
      };
    }>("/v2/online-checkout/payment-links", {
      method: "POST",
      body: payload,
    });

    const link = res.payment_link;
    if (!link?.url || !link.order_id) {
      throw new Error(
        "Square Checkout API did not return a payment link URL."
      );
    }

    const record: ConfirmedOrderRecord = {
      orderId: link.order_id,
      orderNumber,
      squareOrderId: link.order_id,
      paymentLinkId: link.id,
      mode: env === "production" ? "square-production" : "square-sandbox",
      status: "OPEN",
      fulfillmentType: validated.fulfillmentType,
      pickupTime: validated.pickupTime,
      pickupLocation: STORE_ADDRESS,
      pickupNotes: fulfillment.notes?.trim() || null,
      customerName: fulfillment.customerName,
      customerEmail: fulfillment.customerEmail,
      items: validated.items,
      subtotalCents: validated.subtotalCents,
      shippingCents: validated.shippingCents,
      taxCents: validated.taxCents,
      totalCents: validated.totalCents,
      createdAt: new Date().toISOString(),
    };

    saveFixtureOrder(record);
    saveFixtureOrder({ ...record, orderId: preRef });

    return {
      checkoutUrl: link.url,
      order: record,
    };
  }

  // Fixture / local preview mode (no Square credentials set yet)
  const squareOrderId = `SQ_SANDBOX_${crypto.randomBytes(5).toString("hex").toUpperCase()}`;
  const orderId = squareOrderId;

  const record: ConfirmedOrderRecord = {
    orderId,
    orderNumber,
    squareOrderId,
    mode: "fixture",
    status: "PAID",
    fulfillmentType: validated.fulfillmentType,
    pickupTime: validated.pickupTime,
    pickupLocation: STORE_ADDRESS,
    pickupNotes: fulfillment.notes?.trim() || null,
    customerName: fulfillment.customerName,
    customerEmail: fulfillment.customerEmail,
    items: validated.items,
    subtotalCents: validated.subtotalCents,
    shippingCents: validated.shippingCents,
    taxCents: validated.taxCents,
    totalCents: validated.totalCents,
    createdAt: new Date().toISOString(),
  };

  saveFixtureOrder(record);

  return {
    checkoutUrl: `/order/confirmed?orderId=${encodeURIComponent(orderId)}&mode=fixture`,
    order: record,
  };
}

/**
 * Fetches an order confirmation record from Square Orders API (when configured)
 * or from the local fixture order store.
 */
export async function getConfirmedOrder(
  orderId: string
): Promise<ConfirmedOrderRecord | null> {
  const local = getFixtureOrder(orderId);

  if (isSquareConfigured() && orderId && !orderId.startsWith("SQ_SANDBOX_")) {
    try {
      const res = await squareFetch<{
        order?: {
          id: string;
          state?: string;
          total_money?: { amount: number };
          total_tax_money?: { amount: number };
          created_at?: string;
          line_items?: Array<{
            catalog_object_id?: string;
            name?: string;
            variation_name?: string;
            quantity?: string;
            base_price_money?: { amount: number };
            total_money?: { amount: number };
            modifiers?: Array<{
              catalog_object_id?: string;
              name?: string;
              total_price_money?: { amount: number };
            }>;
          }>;
          fulfillments?: Array<{
            type?: string;
            pickup_details?: {
              note?: string;
              recipient?: { display_name?: string; email_address?: string };
            };
            shipment_details?: {
              shipping_note?: string;
              recipient?: { display_name?: string; email_address?: string };
            };
          }>;
        };
      }>(`/v2/orders/${encodeURIComponent(orderId)}`, { method: "GET" });

      if (res.order) {
        const sq = res.order;
        const f = sq.fulfillments?.[0];
        const isPickup = f?.type === "PICKUP";
        const recipient = isPickup
          ? f?.pickup_details?.recipient
          : f?.shipment_details?.recipient;

        const mappedItems = (sq.line_items || []).map((li) => ({
          catalogObjectId: li.catalog_object_id || "",
          itemId: "",
          productSlug: "",
          productName: li.name || "Coffee Latitudes Item",
          variationName: li.variation_name || "",
          categorySlug: "bagged-coffee" as const,
          modifiers: (li.modifiers || []).map((m) => ({
            id: m.catalog_object_id || "",
            name: m.name || "",
            listName: "Option",
            priceCents: m.total_price_money?.amount ?? 0,
          })),
          unitPriceCents: li.base_price_money?.amount ?? 0,
          quantity: Number.parseInt(li.quantity || "1", 10) || 1,
          lineTotalCents: li.total_money?.amount ?? 0,
          notes: null,
        }));

        const totalCents = sq.total_money?.amount ?? local?.totalCents ?? 0;
        const taxCents = sq.total_tax_money?.amount ?? local?.taxCents ?? 0;

        return {
          orderId: sq.id,
          orderNumber: local?.orderNumber || `SQ-${sq.id.slice(-8).toUpperCase()}`,
          squareOrderId: sq.id,
          mode:
            getSquareEnvironment() === "production"
              ? "square-production"
              : "square-sandbox",
          status:
            sq.state === "COMPLETED"
              ? "COMPLETED"
              : sq.state === "OPEN"
                ? "OPEN"
                : "PAID",
          fulfillmentType: isPickup ? "PICKUP" : "SHIPPING",
          pickupTime: local?.pickupTime || null,
          pickupLocation: STORE_ADDRESS,
          pickupNotes:
            f?.pickup_details?.note ||
            f?.shipment_details?.shipping_note ||
            local?.pickupNotes ||
            null,
          customerName: recipient?.display_name || local?.customerName || "Valued Guest",
          customerEmail: recipient?.email_address || local?.customerEmail || "",
          items: mappedItems.length > 0 ? mappedItems : local?.items || [],
          subtotalCents: Math.max(0, totalCents - taxCents),
          shippingCents: local?.shippingCents ?? 0,
          taxCents,
          totalCents,
          createdAt: sq.created_at || local?.createdAt || new Date().toISOString(),
        };
      }
    } catch (error) {
      console.error("Failed to retrieve Square order:", error);
    }
  }

  return local;
}
