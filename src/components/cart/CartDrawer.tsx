"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Lock,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useCart } from "./CartContext";
import { formatCurrency } from "@/lib/pricing";
import {
  FREE_SHIPPING_THRESHOLD_CENTS,
  STORE_ADDRESS,
  STORE_GOOGLE_MAPS_URL,
} from "@/lib/square/client";

const PICKUP_TIME_OPTIONS = [
  "ASAP (~15 minutes)",
  "In 30 minutes",
  "In 1 hour",
  "Later today",
];

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function CartDrawer() {
  const router = useRouter();
  const {
    items,
    isOpen,
    fulfillmentType,
    setFulfillmentType,
    subtotalCents,
    shippingCents,
    freeShippingRemainingCents,
    taxCents,
    totalCents,
    hasCafeItems,
    isMixedCart,
    closeCart,
    updateQuantity,
    removeItem,
    removeCafeItems,
    clearCart,
  } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [pickupTime, setPickupTime] = useState(PICKUP_TIME_OPTIONS[0]);
  const [pickupNotes, setPickupNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const panelRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastActiveElementRef = useRef<HTMLElement | null>(null);

  // Close on Escape + trap focus inside drawer + restore focus on close
  useEffect(() => {
    if (!isOpen) return;

    lastActiveElementRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Move focus into the dialog
    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 10);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeCart();
        return;
      }

      if (e.key === "Tab" && panelRef.current) {
        const focusable = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);

        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (
            document.activeElement === first ||
            !panelRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !panelRef.current.contains(document.activeElement)
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      lastActiveElementRef.current?.focus?.();
    };
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  const shippingBlockedByCafe = hasCafeItems && fulfillmentType === "SHIPPING";
  const freeShippingProgressPct = Math.min(
    100,
    Math.round((subtotalCents / FREE_SHIPPING_THRESHOLD_CENTS) * 100)
  );

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (items.length === 0) {
      setError("Your bag is empty.");
      return;
    }

    if (shippingBlockedByCafe) {
      setError(
        "Café items are only available for Tampa Store Pickup. Switch to Pickup or remove café items to ship."
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          fulfillmentType,
          pickupTime: fulfillmentType === "PICKUP" ? pickupTime : undefined,
          pickupNotes: pickupNotes.trim() || undefined,
          items: items.map((item) => ({
            catalogObjectId: item.catalogObjectId,
            productId: item.itemId,
            quantity: item.quantity,
            modifierIds: item.modifiers.map((m) => m.id),
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Checkout failed. Please try again.");
      }

      clearCart();
      closeCart();

      if (typeof data.url === "string") {
        if (data.url.startsWith("http")) {
          window.location.href = data.url;
        } else {
          router.push(data.url);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to complete checkout."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      data-testid="cart-drawer"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-espresso-950/70 backdrop-blur-sm transition-opacity"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <aside
        ref={panelRef}
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-crema-50 text-espresso-950 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-crema-200 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-terracotta-600" />
            <h2 className="font-serif text-xl font-semibold tracking-tight">
              Your Bag
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeCart}
            aria-label="Close bag"
            data-testid="cart-close-button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-espresso-700 transition hover:bg-crema-200/70 hover:text-espresso-950 focus:outline-none focus:ring-2 focus:ring-espresso-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Shipping Progress Bar ($55 threshold) */}
        {items.length > 0 && fulfillmentType === "SHIPPING" && !hasCafeItems && (
          <div
            data-testid="free-shipping-bar"
            className="border-b border-crema-200 bg-crema-100/80 px-6 py-3"
          >
            {freeShippingRemainingCents > 0 ? (
              <p className="flex items-center gap-2 text-xs font-medium text-espresso-800">
                <Truck className="h-4 w-4 flex-shrink-0 text-terracotta-600" />
                <span>
                  <strong className="font-semibold text-espresso-950">
                    {formatCurrency(freeShippingRemainingCents)}
                  </strong>{" "}
                  away from{" "}
                  <strong className="font-semibold text-canopy-800">
                    FREE shipping
                  </strong>{" "}
                  (orders over $55)
                </span>
              </p>
            ) : (
              <p className="flex items-center gap-2 text-xs font-semibold text-canopy-800">
                <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-canopy-700" />
                You unlocked FREE shipping on this order!
              </p>
            )}
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-crema-200">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  freeShippingRemainingCents === 0
                    ? "bg-canopy-700"
                    : "bg-terracotta-500"
                }`}
                style={{ width: `${freeShippingProgressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 rounded-full bg-crema-200/60 p-4 text-espresso-700">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <p className="font-serif text-lg font-medium text-espresso-900">
                Your bag is empty
              </p>
              <p className="mt-1.5 max-w-xs text-sm text-espresso-700">
                Explore small-batch single origins roasted in Tampa, or order
                fresh café drinks &amp; bites for local pick-up.
              </p>
              <div className="mt-6 flex w-full max-w-xs flex-col gap-2.5">
                <Link
                  href="/shop?category=bagged-coffee"
                  onClick={closeCart}
                  data-testid="empty-cart-shop-coffee"
                  className="inline-flex w-full items-center justify-center rounded-full bg-espresso-950 px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-crema-50 transition hover:bg-canopy-800"
                >
                  Shop Coffee
                </Link>
                <Link
                  href="/menu#pickup"
                  onClick={closeCart}
                  data-testid="empty-cart-view-menu"
                  className="inline-flex w-full items-center justify-center rounded-full border border-espresso-900 px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-espresso-950 transition hover:bg-espresso-950 hover:text-crema-50"
                >
                  View Café Menu
                </Link>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-crema-200">
              {items.map((item) => {
                const detailTags = [
                  item.variationName !== "Standard" ? item.variationName : null,
                  ...item.modifiers.map((m) => m.name),
                ].filter(Boolean);

                return (
                  <li
                    key={item.key}
                    className="flex gap-4 py-4"
                    data-testid="cart-item"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-16 w-16 flex-shrink-0 rounded-lg border border-crema-200 bg-espresso-900 object-cover"
                    />
                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-semibold text-espresso-950">
                            {item.name}
                          </h3>
                          {item.fulfillmentScope === "PICKUP_ONLY" && (
                            <span className="mt-0.5 inline-block rounded bg-canopy-800/10 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-canopy-800">
                              Tampa Pickup Only
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          aria-label={`Remove ${item.name}`}
                          className="text-espresso-600 transition hover:text-terracotta-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {detailTags.length > 0 && (
                        <p className="mt-0.5 text-xs text-espresso-700">
                          {detailTags.join(" • ")}
                        </p>
                      )}

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-crema-300 bg-white">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.key, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="px-2.5 py-1 text-espresso-700 hover:text-espresso-950"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[1.5rem] text-center text-xs font-medium">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.key, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                            className="px-2.5 py-1 text-espresso-700 hover:text-espresso-950"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-espresso-950">
                          {formatCurrency(item.unitPriceCents * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Fulfillment, Totals & Checkout Form */}
        {items.length > 0 && (
          <form
            onSubmit={handleCheckout}
            className="max-h-[58vh] space-y-3.5 overflow-y-auto border-t border-crema-200 bg-crema-100/85 px-4 py-4 sm:px-6"
          >
            {/* Fulfillment Toggle */}
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-espresso-700">
                Fulfillment Method
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFulfillmentType("PICKUP")}
                  data-testid="fulfillment-pickup"
                  aria-pressed={fulfillmentType === "PICKUP"}
                  className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    fulfillmentType === "PICKUP"
                      ? "border-espresso-950 bg-espresso-950 text-crema-50"
                      : "border-crema-300 bg-white text-espresso-800 hover:border-espresso-700"
                  }`}
                >
                  <Store className="h-3.5 w-3.5" />
                  Store Pickup
                </button>
                <button
                  type="button"
                  onClick={() => setFulfillmentType("SHIPPING")}
                  data-testid="fulfillment-shipping"
                  aria-pressed={fulfillmentType === "SHIPPING"}
                  className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    fulfillmentType === "SHIPPING"
                      ? "border-espresso-950 bg-espresso-950 text-crema-50"
                      : "border-crema-300 bg-white text-espresso-800 hover:border-espresso-700"
                  }`}
                >
                  <Truck className="h-3.5 w-3.5" />
                  Shipping
                </button>
              </div>
            </div>

            {/* Mixed-cart / café-shipping guard */}
            {shippingBlockedByCafe && (
              <div
                role="alert"
                data-testid="mixed-cart-warning"
                className="rounded-xl border border-terracotta-500/40 bg-terracotta-600/10 p-3 text-xs text-espresso-900"
              >
                <p className="flex items-start gap-2 font-medium">
                  <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-terracotta-600" />
                  <span>
                    {isMixedCart
                      ? "Your bag mixes café items with shippable coffee. Pick everything up together in Tampa, or split your order to ship bagged coffee."
                      : "Café menu drinks & bites are available for Tampa Store Pickup only."}
                  </span>
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setFulfillmentType("PICKUP")}
                    className="rounded-full bg-espresso-950 px-3 py-1.5 text-[11px] font-semibold text-crema-50 hover:bg-canopy-800"
                  >
                    Switch to Tampa Pickup
                  </button>
                  {isMixedCart && (
                    <button
                      type="button"
                      onClick={removeCafeItems}
                      className="rounded-full border border-espresso-800 px-3 py-1.5 text-[11px] font-semibold text-espresso-900 hover:bg-white"
                    >
                      Remove Café Items
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Tampa Pickup Details */}
            {fulfillmentType === "PICKUP" && (
              <div className="rounded-xl border border-crema-300/80 bg-white p-3 text-xs">
                <a
                  href={STORE_GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2 text-espresso-800 hover:text-terracotta-600"
                >
                  <MapPin className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-terracotta-600" />
                  <span className="underline decoration-crema-400 underline-offset-2">
                    {STORE_ADDRESS}
                  </span>
                </a>
                <div className="mt-2.5">
                  <label
                    htmlFor="checkout-pickup-time"
                    className="block text-[10px] font-semibold uppercase tracking-wider text-espresso-700"
                  >
                    Preferred Pickup Time
                  </label>
                  <select
                    id="checkout-pickup-time"
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-crema-300 bg-crema-50 px-3 py-2 text-base font-medium text-espresso-950 focus:border-canopy-700 focus:outline-none sm:min-h-0 sm:py-1.5 sm:text-xs"
                  >
                    {PICKUP_TIME_OPTIONS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Totals */}
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-espresso-800">
                <span>Subtotal</span>
                <span
                  className="font-semibold text-espresso-950"
                  data-testid="cart-subtotal"
                >
                  {formatCurrency(subtotalCents)}
                </span>
              </div>
              <div className="flex justify-between text-espresso-700">
                <span>
                  {fulfillmentType === "PICKUP" ? "Store Pickup" : "Shipping"}
                </span>
                <span data-testid="cart-shipping">
                  {shippingCents === 0 ? "FREE" : formatCurrency(shippingCents)}
                </span>
              </div>
              <div className="flex justify-between text-espresso-700">
                <span>Estimated Tax</span>
                <span data-testid="cart-tax">{formatCurrency(taxCents)}</span>
              </div>
              <div className="flex justify-between border-t border-crema-300/70 pt-2 text-base font-semibold text-espresso-950">
                <span>Total</span>
                <span data-testid="cart-total">
                  {formatCurrency(totalCents)}
                </span>
              </div>
            </div>

            {/* Customer Details */}
            <div className="grid gap-2 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-[11px] font-medium uppercase tracking-wider text-espresso-700"
                >
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  name="customerName"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="James Frank"
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-crema-300 bg-white px-3 py-2 text-base text-espresso-950 placeholder:text-espresso-600/50 focus:border-canopy-700 focus:outline-none focus:ring-1 focus:ring-canopy-700 sm:min-h-0 sm:py-1.5 sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-email"
                  className="block text-[11px] font-medium uppercase tracking-wider text-espresso-700"
                >
                  Email
                </label>
                <input
                  id="checkout-email"
                  name="customerEmail"
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-crema-300 bg-white px-3 py-2 text-base text-espresso-950 placeholder:text-espresso-600/50 focus:border-canopy-700 focus:outline-none focus:ring-1 focus:ring-canopy-700 sm:min-h-0 sm:py-1.5 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="checkout-notes"
                className="block text-[11px] font-medium uppercase tracking-wider text-espresso-700"
              >
                Order Notes (Optional)
              </label>
              <input
                id="checkout-notes"
                name="pickupNotes"
                type="text"
                value={pickupNotes}
                onChange={(e) => setPickupNotes(e.target.value)}
                placeholder="Extra hot, leave at front desk..."
                className="mt-1 min-h-[44px] w-full rounded-lg border border-crema-300 bg-white px-3 py-2 text-base text-espresso-950 placeholder:text-espresso-600/50 focus:border-canopy-700 focus:outline-none focus:ring-1 focus:ring-canopy-700 sm:min-h-0 sm:py-1.5 sm:text-sm"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-terracotta-600/10 px-3 py-2 text-xs font-medium text-terracotta-600"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || shippingBlockedByCafe}
              data-testid="checkout-submit"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-espresso-950 px-5 py-3 text-sm font-semibold uppercase tracking-widest text-crema-50 transition hover:bg-canopy-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating Square Order...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Checkout via Square • {formatCurrency(totalCents)}
                </>
              )}
            </button>
            <p className="text-center text-[11px] text-espresso-700">
              Prices &amp; inventory are verified server-side via Square.
            </p>
          </form>
        )}
      </aside>
    </div>
  );
}
