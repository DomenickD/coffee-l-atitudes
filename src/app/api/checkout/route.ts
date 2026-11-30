import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { CheckoutValidationError } from "@/lib/pricing";
import { sendOrderConfirmationEmail } from "@/lib/email";
import { getCatalog } from "@/lib/square/catalog";
import { buildValidatedSquareOrder } from "@/lib/square/orders";
import { createSquareCheckoutLink } from "@/lib/square/checkout";

const checkoutSchema = z.object({
  customerName: z.string().trim().min(1, "Name is required").max(120),
  customerEmail: z.string().trim().email("Valid email is required").max(180),
  customerPhone: z.string().trim().max(40).optional().nullable(),
  fulfillmentType: z.enum(["PICKUP", "SHIPPING"]).default("SHIPPING"),
  pickupTime: z.string().trim().max(80).optional().nullable(),
  pickupNotes: z.string().trim().max(300).optional().nullable(),
  items: z
    .array(
      z.object({
        catalogObjectId: z.string().min(1).optional(),
        productId: z.string().min(1).optional(),
        quantity: z.number().int().min(1).max(50),
        modifierIds: z.array(z.string().min(1)).optional(),
        grindOption: z.string().max(80).optional().nullable(),
        notes: z.string().max(240).optional().nullable(),
      })
    )
    .min(1, "Bag must contain at least one item"),
});

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.json().catch(() => null);
    if (!rawBody) {
      return NextResponse.json(
        { error: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const parsed = checkoutSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid checkout request.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const {
      customerName,
      customerEmail,
      customerPhone,
      fulfillmentType,
      pickupTime,
      pickupNotes,
      items,
    } = parsed.data;

    // Fetch authoritative catalog (Square live API or /fixtures/square-catalog.json)
    const { products } = await getCatalog();

    const fulfillment = {
      type: fulfillmentType,
      pickupTime: pickupTime || undefined,
      notes: pickupNotes || undefined,
      customerName,
      customerEmail,
      customerPhone: customerPhone || undefined,
    };

    const validated = buildValidatedSquareOrder(items, products, fulfillment);

    const origin =
      process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
      request.nextUrl.origin;

    const { checkoutUrl, order } = await createSquareCheckoutLink({
      validated,
      fulfillment,
      origin,
    });

    if (order.mode === "fixture") {
      await sendOrderConfirmationEmail({
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        orderType: order.fulfillmentType,
        subtotalCents: order.subtotalCents,
        taxCents: order.taxCents,
        totalCents: order.totalCents,
        items: order.items.map((item) => ({
          productName: `${item.productName}${item.variationName ? ` (${item.variationName})` : ""}`,
          quantity: item.quantity,
          lineTotalCents: item.lineTotalCents,
          grindOption:
            item.modifiers.find((m) =>
              m.listName.toLowerCase().includes("grind")
            )?.name ?? null,
          weightOption: item.variationName || null,
          sizeOption: null,
        })),
      });
    }

    return NextResponse.json(
      {
        url: checkoutUrl,
        orderId: order.orderId,
        squareOrderId: order.squareOrderId,
        orderNumber: order.orderNumber,
        fulfillmentType: order.fulfillmentType,
        subtotalCents: order.subtotalCents,
        shippingCents: order.shippingCents,
        taxCents: order.taxCents,
        totalCents: order.totalCents,
        mode: order.mode,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof CheckoutValidationError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    console.error("POST /api/checkout failed:", error);
    return NextResponse.json(
      { error: "Unable to create Square checkout session." },
      { status: 500 }
    );
  }
}
