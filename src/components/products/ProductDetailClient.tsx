"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  ExternalLink,
  MapPin,
  Minus,
  Mountain,
  Plus,
  ShoppingBag,
  Sprout,
  Store,
  Truck,
} from "lucide-react";
import {
  CartModifierSelection,
  useCart,
} from "@/components/cart/CartContext";
import { MiniOriginMap } from "@/components/origins/MiniOriginMap";
import { EnrichedOrigin } from "@/lib/origins/types";
import { formatCurrency } from "@/lib/pricing";
import { STORE_ADDRESS, STORE_GOOGLE_MAPS_URL } from "@/lib/square/client";
import { NormalizedProduct } from "@/lib/square/types";
import { ProductCard } from "./ProductCard";

interface ProductDetailClientProps {
  product: NormalizedProduct;
  similarProducts: NormalizedProduct[];
  origin?: EnrichedOrigin | null;
}

export function ProductDetailClient({
  product,
  similarProducts,
  origin = null,
}: ProductDetailClientProps) {
  const { addItem } = useCart();

  const defaultVarIdx = Math.max(
    0,
    product.variations.findIndex((v) => v.inventoryStatus !== "SOLD_OUT")
  );
  const [selectedVarIdx, setSelectedVarIdx] = useState<number>(defaultVarIdx);
  const [activeImageIdx, setActiveImageIdx] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  // Required modifiers start unset so Add to Bag is blocked until chosen
  const [selectedModifiers, setSelectedModifiers] = useState<
    Record<string, string>
  >({});
  const [validationError, setValidationError] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);

  const selectedVariation =
    product.variations[selectedVarIdx] || product.variations[0];

  const resolvedModifiers: CartModifierSelection[] = [];
  for (const list of product.modifierLists) {
    const chosenId = selectedModifiers[list.id];
    if (!chosenId) continue;
    const mod = list.modifiers.find((m) => m.id === chosenId);
    if (mod) {
      resolvedModifiers.push({
        id: mod.id,
        name: mod.name,
        listId: list.id,
        listName: list.name,
        priceCents: mod.priceCents,
      });
    }
  }

  const modifierExtraCents = resolvedModifiers.reduce(
    (sum, m) => sum + m.priceCents,
    0
  );
  const unitPriceCents =
    (selectedVariation?.priceCents ?? product.priceCents) + modifierExtraCents;
  const lineTotalCents = unitPriceCents * quantity;

  const isSoldOut =
    !selectedVariation || selectedVariation.inventoryStatus === "SOLD_OUT";
  const isLowStock =
    !isSoldOut && selectedVariation.inventoryStatus === "LOW_STOCK";
  const maxQty =
    selectedVariation?.stockQuantity !== null &&
    selectedVariation?.stockQuantity !== undefined
      ? Math.max(1, Math.min(25, selectedVariation.stockQuantity))
      : 25;

  const activeImage = product.images[activeImageIdx] || product.imageUrl;

  function handleAddToBag() {
    if (isSoldOut || !selectedVariation) return;

    for (const list of product.modifierLists) {
      if (list.required && !selectedModifiers[list.id]) {
        setValidationError(
          `Please select a ${list.name} before adding to your bag.`
        );
        return;
      }
    }

    setValidationError(null);
    addItem({
      catalogObjectId: selectedVariation.id,
      itemId: product.id,
      productSlug: product.slug,
      name: product.name,
      variationName: selectedVariation.name,
      categorySlug: product.category.slug,
      fulfillmentScope: product.fulfillmentScope,
      imageUrl: product.imageUrl,
      unitPriceCents,
      quantity,
      modifiers: resolvedModifiers,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  }

  const backHref =
    product.category.slug === "cafe-menu"
      ? "/menu"
      : `/shop?category=${product.category.slug}`;

  return (
    <div className="pt-20">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-1.5 text-xs font-medium text-espresso-700"
        >
          <Link href="/" className="hover:text-espresso-950">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-espresso-600/60" />
          <Link
            href={product.category.slug === "cafe-menu" ? "/menu" : "/shop"}
            className="hover:text-espresso-950"
          >
            {product.category.slug === "cafe-menu" ? "Café Menu" : "Shop"}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-espresso-600/60" />
          <Link href={backHref} className="hover:text-espresso-950">
            {product.category.name}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-espresso-600/60" />
          <span className="text-espresso-950">{product.name}</span>
        </nav>

        {/* Main 2-column Product Layout */}
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left: Gallery */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-crema-200 bg-espresso-900 shadow-sm">
              <img
                src={activeImage}
                alt={product.name}
                className={`aspect-[4/3] w-full object-cover ${
                  isSoldOut ? "opacity-65 grayscale-[30%]" : ""
                }`}
              />
              {isSoldOut ? (
                <span
                  data-testid="detail-sold-out-badge"
                  className="absolute left-4 top-4 rounded-full bg-espresso-950/95 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-crema-100"
                >
                  Sold Out
                </span>
              ) : isLowStock ? (
                <span
                  data-testid="detail-low-stock-badge"
                  className="absolute left-4 top-4 rounded-full bg-terracotta-600 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-white shadow"
                >
                  Low Stock
                  {selectedVariation.stockQuantity !== null
                    ? ` • Only ${selectedVariation.stockQuantity} left`
                    : ""}
                </span>
              ) : product.badge ? (
                <span className="absolute left-4 top-4 rounded-full bg-espresso-950/85 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-crema-200 backdrop-blur-sm">
                  {product.badge}
                </span>
              ) : null}

              {product.roastLevel && (
                <span className="absolute bottom-4 right-4 rounded-full bg-white/95 px-3.5 py-1 text-xs font-semibold text-espresso-950 shadow">
                  {product.roastLevel === "Decaf"
                    ? "Decaf"
                    : `${product.roastLevel} Roast`}
                </span>
              )}
            </div>

            {/* Thumbnail strip when multiple images */}
            {product.images.length > 1 && (
              <div className="mt-4 flex gap-3">
                {product.images.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`View image ${idx + 1}`}
                    className={`overflow-hidden rounded-xl border-2 transition ${
                      idx === activeImageIdx
                        ? "border-espresso-950 ring-2 ring-espresso-950/20"
                        : "border-crema-200 opacity-75 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} preview ${idx + 1}`}
                      className="h-16 w-20 object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Info & Purchase Controls */}
          <div className="flex flex-col lg:col-span-6">
            {product.origin && (
              <p className="font-mono text-xs uppercase tracking-[0.26em] text-canopy-700">
                {product.origin}
              </p>
            )}
            <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-espresso-950 sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-3 flex items-baseline gap-3">
              <span
                data-testid="detail-price"
                className="font-serif text-2xl font-semibold text-espresso-950"
              >
                {formatCurrency(unitPriceCents)}
              </span>
              {selectedVariation.sku && (
                <span className="font-mono text-xs text-espresso-600">
                  SKU: {selectedVariation.sku}
                </span>
              )}
            </div>

            <p className="mt-4 text-base leading-relaxed text-espresso-800">
              {product.description}
            </p>

            {/* Tasting notes */}
            {product.tastingNotes.length > 0 && (
              <div className="mt-5">
                <span className="block font-mono text-[11px] uppercase tracking-[0.2em] text-espresso-700">
                  Tasting Notes &amp; Highlights
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.tastingNotes.map((note) => (
                    <span
                      key={note}
                      className="rounded-full border border-crema-200 bg-crema-100 px-3 py-1 text-xs font-medium text-espresso-900"
                    >
                      {note}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-7 space-y-5 border-t border-crema-200 pt-6">
              {/* Variations */}
              {product.variations.length > 1 && (
                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-espresso-800">
                    {product.category.slug === "cafe-menu"
                      ? "Size / Style"
                      : "Size / Variation"}
                  </span>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {product.variations.map((v, idx) => {
                      const active = idx === selectedVarIdx;
                      const vSoldOut = v.inventoryStatus === "SOLD_OUT";
                      return (
                        <button
                          key={v.id}
                          type="button"
                          disabled={vSoldOut}
                          onClick={() => {
                            setSelectedVarIdx(idx);
                            setQuantity(1);
                          }}
                          aria-pressed={active}
                          data-testid={`detail-variation-${idx}`}
                          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
                            active
                              ? "border-espresso-950 bg-espresso-950 text-crema-50 shadow-sm"
                              : vSoldOut
                                ? "cursor-not-allowed border-crema-200 bg-crema-100 text-espresso-600/50 line-through"
                                : "border-crema-300 bg-white text-espresso-900 hover:border-espresso-800"
                          }`}
                        >
                          <span>{v.name}</span>
                          <span>{formatCurrency(v.priceCents)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Modifiers (Grind Size — required) */}
              {product.modifierLists.map((list) => {
                const isGrind = list.name.toLowerCase().includes("grind");
                const chosenId = selectedModifiers[list.id] || "";
                return (
                  <div key={list.id}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-espresso-800">
                        {list.name}
                        {list.required && (
                          <span className="ml-1.5 rounded bg-terracotta-600/10 px-1.5 py-0.5 text-[10px] font-bold text-terracotta-600">
                            Required
                          </span>
                        )}
                      </span>
                    </div>
                    <div
                      role="radiogroup"
                      aria-label={list.name}
                      className="mt-2 grid gap-2 sm:grid-cols-2"
                    >
                      {list.modifiers.map((mod) => {
                        const selected = chosenId === mod.id;
                        return (
                          <button
                            key={mod.id}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            data-testid={
                              isGrind
                                ? `detail-grind-${mod.id}`
                                : `detail-mod-${mod.id}`
                            }
                            onClick={() => {
                              setSelectedModifiers((prev) => ({
                                ...prev,
                                [list.id]:
                                  !list.required && prev[list.id] === mod.id
                                    ? ""
                                    : mod.id,
                              }));
                              setValidationError(null);
                            }}
                            className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                              selected
                                ? "border-terracotta-600 bg-terracotta-600 text-white shadow-sm"
                                : "border-crema-300 bg-white text-espresso-900 hover:border-espresso-800"
                            }`}
                          >
                            <span>{mod.name}</span>
                            {mod.priceCents > 0 && (
                              <span>+{formatCurrency(mod.priceCents)}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* Quantity & Add to Bag */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="inline-flex items-center self-start rounded-full border border-crema-300 bg-white px-2 py-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    data-testid="detail-qty-minus"
                    className="rounded-full p-2 text-espresso-700 hover:bg-crema-100 hover:text-espresso-950"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span
                    data-testid="detail-qty-value"
                    className="min-w-[2.5rem] text-center text-sm font-semibold text-espresso-950"
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    aria-label="Increase quantity"
                    data-testid="detail-qty-plus"
                    className="rounded-full p-2 text-espresso-700 hover:bg-crema-100 hover:text-espresso-950"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={isSoldOut}
                  onClick={handleAddToBag}
                  data-testid="detail-add-to-bag"
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-espresso-950 px-6 py-3.5 text-xs font-semibold uppercase tracking-widest text-crema-50 shadow-sm transition hover:bg-canopy-800 disabled:cursor-not-allowed disabled:bg-espresso-700/40"
                >
                  {isSoldOut ? (
                    "Currently Sold Out"
                  ) : justAdded ? (
                    <>
                      <Check className="h-4 w-4" />
                      Added to Bag
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      Add to Bag • {formatCurrency(lineTotalCents)}
                    </>
                  )}
                </button>
              </div>

              {validationError && (
                <p
                  role="alert"
                  data-testid="detail-validation-error"
                  className="flex items-center gap-2 rounded-xl border border-terracotta-500/40 bg-terracotta-600/10 px-4 py-2.5 text-xs font-semibold text-terracotta-600"
                >
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  {validationError}
                </p>
              )}

              {/* Fulfillment Info Box */}
              <div className="grid gap-3 rounded-2xl border border-crema-200 bg-crema-100/70 p-4 text-xs text-espresso-800 sm:grid-cols-2">
                {product.fulfillmentScope === "SHIPPABLE" ? (
                  <div className="flex items-start gap-2.5">
                    <Truck className="mt-0.5 h-4 w-4 flex-shrink-0 text-terracotta-600" />
                    <div>
                      <p className="font-semibold text-espresso-950">
                        Free Shipping Over $55
                      </p>
                      <p className="mt-0.5 text-espresso-700">
                        Small-batch roasted and dispatched fresh from Tampa.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-2.5">
                    <Store className="mt-0.5 h-4 w-4 flex-shrink-0 text-canopy-700" />
                    <div>
                      <p className="font-semibold text-espresso-950">
                        Prepared Fresh for Pickup
                      </p>
                      <p className="mt-0.5 text-espresso-700">
                        Café beverages &amp; bites are available for local Tampa
                        store pickup.
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-canopy-700" />
                  <div>
                    <p className="font-semibold text-espresso-950">
                      Tampa Store Pickup
                    </p>
                    <a
                      href={STORE_GOOGLE_MAPS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-flex items-center gap-1 text-espresso-700 underline decoration-crema-400 underline-offset-2 hover:text-espresso-950"
                    >
                      {STORE_ADDRESS}
                      <ExternalLink className="h-3 w-3 flex-shrink-0" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Where It's From (Origin Mini-Map + Fact Strip + Story Link) */}
        {origin && (
          <section
            data-testid="where-its-from-section"
            className="mt-16 rounded-3xl border border-crema-200 bg-crema-100/60 p-6 sm:p-8"
          >
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.26em] text-canopy-700">
                  <Compass className="h-4 w-4 text-terracotta-600" />
                  Where It&apos;s From
                </p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-espresso-950 sm:text-3xl">
                  {origin.region}, {origin.country}
                </h2>
                {origin.storyHeadline && (
                  <p className="mt-1 font-serif text-base italic text-terracotta-600">
                    “{origin.storyHeadline}”
                  </p>
                )}
              </div>
              <Link
                href={`/origins/${origin.slug}`}
                data-testid="where-its-from-story-link"
                className="inline-flex items-center gap-2 self-start rounded-full bg-espresso-950 px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-crema-50 transition hover:bg-canopy-800 md:self-auto"
              >
                <BookOpen className="h-3.5 w-3.5" />
                {origin.story ? "Read the Full Story" : "View Origin Profile"}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <MiniOriginMap origin={origin} />
              </div>
              <div className="space-y-4 lg:col-span-5">
                <dl className="grid grid-cols-2 gap-3 text-xs">
                  {origin.producer && (
                    <div className="col-span-2 rounded-2xl border border-crema-200 bg-white p-3.5">
                      <dt className="font-mono text-[10px] uppercase tracking-wider text-espresso-600">
                        Producer
                      </dt>
                      <dd className="mt-0.5 text-sm font-semibold text-espresso-950">
                        {origin.producer}
                      </dd>
                    </div>
                  )}
                  {origin.altitudeFt && (
                    <div className="rounded-2xl border border-crema-200 bg-white p-3.5">
                      <dt className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-espresso-600">
                        <Mountain className="h-3 w-3 text-canopy-700" />
                        Altitude
                      </dt>
                      <dd className="mt-0.5 text-sm font-semibold text-espresso-950">
                        {origin.altitudeFt.toLocaleString()} ft
                      </dd>
                    </div>
                  )}
                  {origin.process && (
                    <div className="rounded-2xl border border-crema-200 bg-white p-3.5">
                      <dt className="font-mono text-[10px] uppercase tracking-wider text-espresso-600">
                        Process
                      </dt>
                      <dd className="mt-0.5 text-sm font-semibold text-espresso-950">
                        {origin.process}
                      </dd>
                    </div>
                  )}
                  {origin.variety && origin.variety.length > 0 && (
                    <div className="col-span-2 rounded-2xl border border-crema-200 bg-white p-3.5">
                      <dt className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-espresso-600">
                        <Sprout className="h-3 w-3 text-canopy-700" />
                        Variety
                      </dt>
                      <dd className="mt-0.5 text-sm font-semibold text-espresso-950">
                        {origin.variety.join(", ")}
                      </dd>
                    </div>
                  )}
                </dl>

                <Link
                  href={`/origins?origin=${origin.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-terracotta-600 hover:text-espresso-950"
                >
                  Explore on the Coffee Belt Map
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Similar Items */}
        {similarProducts.length > 0 && (
          <section className="mt-20 border-t border-crema-200 pt-14">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.26em] text-canopy-700">
                  Same Category
                </p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-espresso-950 sm:text-3xl">
                  Similar Items
                </h2>
              </div>
              <Link
                href={backHref}
                className="text-xs font-semibold uppercase tracking-widest text-terracotta-600 hover:text-espresso-950"
              >
                View All {product.category.name} →
              </Link>
            </div>

            <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {similarProducts.slice(0, 3).map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
