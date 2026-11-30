import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Coffee,
  ExternalLink,
  MapPin,
  Package,
  Store,
  Truck,
} from "lucide-react";
import { formatCurrency } from "@/lib/pricing";
import {
  STORE_ADDRESS,
  STORE_EMAIL,
  STORE_GOOGLE_MAPS_URL,
  STORE_PHONE,
  STORE_PHONE_HREF,
} from "@/lib/square/client";
import { getConfirmedOrder } from "@/lib/square/checkout";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Order Confirmed | Coffee Latitudes",
  description:
    "Your Coffee Latitudes order status and confirmation receipt powered by Square.",
};

interface OrderConfirmedPageProps {
  searchParams: Promise<{ orderId?: string; ref?: string; mode?: string }>;
}

export default async function OrderConfirmedPage({
  searchParams,
}: OrderConfirmedPageProps) {
  const params = await searchParams;
  const lookupId = params.orderId || params.ref || "";
  const order = lookupId ? await getConfirmedOrder(lookupId) : null;

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <div
          data-testid="order-confirmation"
          className="overflow-hidden rounded-3xl border border-crema-200 bg-white shadow-lg"
        >
          <div className="bg-canopy-900 px-8 py-10 text-center text-crema-50">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-crema-50/15 text-crema-200">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <p className="mt-4 font-mono text-xs uppercase tracking-[0.28em] text-crema-300">
              {order?.mode === "fixture" || params.mode === "fixture"
                ? "Interactive Demo Preview • No Charge Placed"
                : order?.mode === "square-sandbox"
                  ? "Square Sandbox Order Confirmed"
                  : "Order Confirmed via Square"}
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold text-white">
              Thank You for Your Order
            </h1>
            {order && (
              <p
                data-testid="confirmed-order-number"
                className="mt-2 font-mono text-sm text-crema-200"
              >
                Order #{order.orderNumber}
              </p>
            )}
          </div>

          <div className="p-8">
            {(order?.mode === "fixture" || params.mode === "fixture") && (
              <div
                data-testid="demo-mode-banner"
                className="mb-6 rounded-2xl border border-crema-300 bg-crema-100/90 p-4 text-xs leading-relaxed text-espresso-900"
              >
                <p className="font-semibold uppercase tracking-wider text-terracotta-600">
                  Demo Mode — What Happens When Square Is Connected
                </p>
                <p className="mt-1 text-espresso-800">
                  This is a live preview using sample catalog data—no card was
                  charged. Once connected to Coffee Latitudes&apos; Square
                  account, clicking <strong>Checkout via Square</strong> sends
                  customers straight to <strong>Square Hosted Checkout</strong>,
                  and this exact order (items, Grind Size modifiers, and Tampa
                  Pickup or Shipping fulfillment) appears automatically in your
                  existing <strong>Square Dashboard &amp; POS</strong>.
                </p>
              </div>
            )}

            {!order ? (
              <div className="py-6 text-center">
                {params.mode === "fixture" ? (
                  <p className="text-sm leading-relaxed text-espresso-800">
                    This interactive demo order was simulated in preview mode.
                    Add any coffee or café item to your bag to preview a fresh
                    itemized Square receipt.
                  </p>
                ) : (
                  <p className="text-sm leading-relaxed text-espresso-800">
                    We couldn&apos;t locate an order for this reference. If you
                    just completed checkout in Square, check your email receipt
                    or reach out to us at{" "}
                    <a
                      href={`mailto:${STORE_EMAIL}`}
                      className="font-semibold underline"
                    >
                      {STORE_EMAIL}
                    </a>{" "}
                    or{" "}
                    <a
                      href={STORE_PHONE_HREF}
                      className="font-semibold underline"
                    >
                      {STORE_PHONE}
                    </a>
                    .
                  </p>
                )}
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-crema-200 pb-5 text-sm">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-espresso-600">
                      Customer
                    </p>
                    <p className="font-semibold text-espresso-950">
                      {order.customerName}
                    </p>
                    {order.customerEmail && (
                      <p className="text-xs text-espresso-700">
                        {order.customerEmail}
                      </p>
                    )}
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-xs uppercase tracking-wider text-espresso-600">
                      Fulfillment &amp; Status
                    </p>
                    <p
                      data-testid="confirmed-fulfillment"
                      className="mt-0.5 inline-flex items-center gap-1.5 font-semibold text-canopy-800"
                    >
                      {order.fulfillmentType === "PICKUP" ? (
                        <Store className="h-4 w-4" />
                      ) : (
                        <Truck className="h-4 w-4" />
                      )}
                      {order.fulfillmentType === "PICKUP"
                        ? "Tampa Store Pickup"
                        : "Shipping"}{" "}
                      • {order.status}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-espresso-600">
                      Square Ref: {order.squareOrderId}
                    </p>
                  </div>
                </div>

                {order.fulfillmentType === "PICKUP" && (
                  <div className="mt-5 rounded-2xl border border-crema-200 bg-crema-100/75 p-4 text-xs text-espresso-800">
                    <p className="font-semibold uppercase tracking-wider text-espresso-950">
                      Pickup Location &amp; Time
                    </p>
                    <a
                      href={STORE_GOOGLE_MAPS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 flex items-center gap-1.5 font-medium text-espresso-900 underline decoration-terracotta-500/50 underline-offset-2 hover:text-terracotta-600"
                    >
                      <MapPin className="h-3.5 w-3.5 flex-shrink-0 text-terracotta-600" />
                      {STORE_ADDRESS}
                      <ExternalLink className="h-3 w-3 flex-shrink-0" />
                    </a>
                    {order.pickupTime && (
                      <p className="mt-1 flex items-center gap-1.5 text-espresso-700">
                        <Clock className="h-3.5 w-3.5 flex-shrink-0 text-canopy-700" />
                        Requested Pickup: <strong>{order.pickupTime}</strong>
                      </p>
                    )}
                  </div>
                )}

                {order.pickupNotes && (
                  <div className="mt-4 rounded-xl bg-crema-100 px-4 py-3 text-xs text-espresso-800">
                    <strong className="uppercase tracking-wider">Notes:</strong>{" "}
                    {order.pickupNotes}
                  </div>
                )}

                <ul className="mt-6 divide-y divide-crema-200">
                  {order.items.map((item, idx) => {
                    const details = [
                      item.variationName,
                      ...item.modifiers.map((m) => `${m.listName}: ${m.name}`),
                    ].filter(Boolean);

                    return (
                      <li
                        key={`${item.catalogObjectId}-${idx}`}
                        className="flex items-start justify-between gap-4 py-3.5 text-sm"
                      >
                        <div>
                          <p className="font-semibold text-espresso-950">
                            {item.quantity} × {item.productName}
                          </p>
                          {details.length > 0 && (
                            <p className="mt-0.5 text-xs text-espresso-700">
                              {details.join(" • ")}
                            </p>
                          )}
                        </div>
                        <span className="font-semibold text-espresso-950">
                          {formatCurrency(item.lineTotalCents)}
                        </span>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-6 space-y-1.5 border-t border-crema-200 pt-5 text-sm">
                  <div className="flex justify-between text-espresso-700">
                    <span>Subtotal</span>
                    <span data-testid="confirmed-subtotal">
                      {formatCurrency(order.subtotalCents)}
                    </span>
                  </div>
                  <div className="flex justify-between text-espresso-700">
                    <span>
                      {order.fulfillmentType === "PICKUP"
                        ? "Store Pickup"
                        : "Shipping"}
                    </span>
                    <span data-testid="confirmed-shipping">
                      {order.shippingCents === 0
                        ? "FREE"
                        : formatCurrency(order.shippingCents)}
                    </span>
                  </div>
                  <div className="flex justify-between text-espresso-700">
                    <span>Estimated Tax</span>
                    <span>{formatCurrency(order.taxCents)}</span>
                  </div>
                  <div className="flex justify-between pt-2 text-base font-semibold text-espresso-950">
                    <span>Total</span>
                    <span data-testid="confirmed-total">
                      {formatCurrency(order.totalCents)}
                    </span>
                  </div>
                </div>
              </>
            )}

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-espresso-950 px-6 py-3 text-xs font-semibold uppercase tracking-widest text-crema-50 transition hover:bg-canopy-800"
              >
                <Package className="h-4 w-4" />
                Continue Shopping
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/menu#pickup"
                className="inline-flex items-center gap-2 rounded-full border border-espresso-900 px-6 py-3 text-xs font-semibold uppercase tracking-widest text-espresso-950 transition hover:bg-espresso-950 hover:text-crema-50"
              >
                <Coffee className="h-4 w-4" />
                View Café Menu
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
