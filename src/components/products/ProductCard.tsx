"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, Check, Plus, Sparkles } from "lucide-react";
import {
  CartModifierSelection,
  useCart,
} from "@/components/cart/CartContext";
import { formatCurrency } from "@/lib/pricing";
import { NormalizedProduct } from "@/lib/square/types";

interface ProductCardProps {
  product: NormalizedProduct;
  /** Optional featured slot badge (e.g. "Coffee Bag", "Food Special", "Drink") */
  featuredCategoryBadge?: string;
  /** Optional slot test id metadata for monthly featured showcase */
  featuredSlot?: string;
}

export function ProductCard({
  product,
  featuredCategoryBadge,
  featuredSlot,
}: ProductCardProps) {
  const { addItem } = useCart();

  const defaultVarIdx = Math.max(
    0,
    product.variations.findIndex((v) => v.inventoryStatus !== "SOLD_OUT")
  );
  const [selectedVarIdx, setSelectedVarIdx] = useState<number>(defaultVarIdx);
  // Required modifiers start empty so customer explicitly picks Grind Size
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

  const isSoldOut =
    !selectedVariation || selectedVariation.inventoryStatus === "SOLD_OUT";
  const isLowStock =
    !isSoldOut && selectedVariation.inventoryStatus === "LOW_STOCK";

  const detailHref =
    product.category.slug === "cafe-menu"
      ? `/shop/${product.slug}`
      : `/shop/${product.slug}`;

  function handleAddToCart() {
    if (isSoldOut || !selectedVariation) return;

    for (const list of product.modifierLists) {
      if (list.required && !selectedModifiers[list.id]) {
        setValidationError(`Please choose a ${list.name} first.`);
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
      quantity: 1,
      modifiers: resolvedModifiers,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  }

  return (
    <article
      id={product.category.slug === "cafe-menu" ? `drink-${product.slug}` : undefined}
      tabIndex={-1}
      data-testid={
        featuredSlot
          ? `monthly-featured-card-${featuredSlot}`
          : `product-card-${product.slug}`
      }
      data-product-slug={product.slug}
      className="flex scroll-mt-40 flex-col overflow-hidden rounded-2xl target:ring-2 target:ring-terracotta-600 target:ring-offset-4 border border-crema-200 bg-white shadow-sm transition hover:shadow-md"
    >
      <Link
        href={detailHref}
        className="group relative block h-52 overflow-hidden bg-espresso-900"
      >
        <img
          src={product.imageUrl}
          alt={product.name}
          className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
            isSoldOut ? "opacity-60 grayscale-[35%]" : ""
          }`}
        />

        {/* Top-left badges */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {featuredCategoryBadge && (
            <span
              data-testid={`featured-slot-badge-${featuredSlot || product.slug}`}
              className="rounded-full bg-canopy-800/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-crema-50 shadow-sm backdrop-blur-sm"
            >
              {featuredCategoryBadge}
            </span>
          )}
          {isSoldOut ? (
            <span
              data-testid={`sold-out-badge-${product.slug}`}
              className="rounded-full bg-espresso-950/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-crema-100"
            >
              Sold Out
            </span>
          ) : isLowStock ? (
            <span
              data-testid={`low-stock-badge-${product.slug}`}
              className="rounded-full bg-terracotta-600 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white shadow-sm"
            >
              Low Stock
              {selectedVariation.stockQuantity !== null
                ? ` • ${selectedVariation.stockQuantity} left`
                : ""}
            </span>
          ) : product.badge && !featuredCategoryBadge ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-espresso-950/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-crema-200 backdrop-blur-sm">
              <Sparkles className="h-3 w-3 text-crema-300" />
              {product.badge}
            </span>
          ) : null}
        </div>

        {product.roastLevel && (
          <span className="absolute bottom-3 right-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-espresso-900 shadow-sm">
            {product.roastLevel === "Decaf"
              ? "Decaf"
              : `${product.roastLevel} Roast`}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            {product.origin && (
              <p className="font-mono text-[11px] uppercase tracking-wider text-canopy-700">
                {product.origin}
              </p>
            )}
            <h3 className="mt-0.5 font-serif text-lg font-semibold leading-snug text-espresso-950">
              <Link
                href={detailHref}
                className="transition hover:text-terracotta-600"
              >
                {product.name}
              </Link>
            </h3>
          </div>
          <span
            data-testid={`product-price-${product.slug}`}
            className="whitespace-nowrap font-serif text-lg font-semibold text-espresso-950"
          >
            {formatCurrency(unitPriceCents)}
          </span>
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-espresso-800">
          {product.description}
        </p>

        {product.tastingNotes.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {product.tastingNotes.slice(0, 3).map((note) => (
              <span
                key={note}
                className="rounded-full bg-crema-100 px-2.5 py-0.5 text-[11px] font-medium text-espresso-800"
              >
                {note}
              </span>
            ))}
          </div>
        )}

        {/* Variation & Modifier Selectors */}
        <div className="mt-auto space-y-3 pt-5">
          {product.variations.length > 1 && (
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-espresso-700">
                {product.category.slug === "cafe-menu" ? "Size / Option" : "Size"}
              </span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {product.variations.map((v, idx) => {
                  const vSoldOut = v.inventoryStatus === "SOLD_OUT";
                  const active = idx === selectedVarIdx;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      disabled={vSoldOut}
                      onClick={() => setSelectedVarIdx(idx)}
                      aria-pressed={active}
                      data-testid={`variation-${product.slug}-${idx}`}
                      className={`min-h-[40px] flex-1 whitespace-nowrap rounded-lg border px-2.5 py-2 text-xs font-semibold transition sm:min-h-0 sm:py-1.5 ${
                        active
                          ? "border-espresso-950 bg-espresso-950 text-crema-50"
                          : vSoldOut
                            ? "cursor-not-allowed border-crema-200 bg-crema-100 text-espresso-600/50 line-through"
                            : "border-crema-300 bg-crema-50 text-espresso-800 hover:border-espresso-700"
                      }`}
                    >
                      {v.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {product.modifierLists.map((list) => {
            const isGrind = list.name.toLowerCase().includes("grind");
            return (
              <div key={list.id}>
                <label
                  htmlFor={`mod-${product.slug}-${list.id}`}
                  className="block text-[11px] font-semibold uppercase tracking-wider text-espresso-700"
                >
                  {list.name}
                  {list.required && (
                    <span className="ml-1 text-terracotta-600">*</span>
                  )}
                </label>
                <select
                  id={`mod-${product.slug}-${list.id}`}
                  data-testid={
                    isGrind
                      ? `grind-select-${product.slug}`
                      : `modifier-select-${product.slug}-${list.id}`
                  }
                  value={selectedModifiers[list.id] ?? ""}
                  onChange={(e) => {
                    setSelectedModifiers((prev) => ({
                      ...prev,
                      [list.id]: e.target.value,
                    }));
                    setValidationError(null);
                  }}
                  className={`mt-1 min-h-[44px] w-full rounded-lg border bg-crema-50 px-3 py-2 text-base font-medium text-espresso-950 focus:border-canopy-700 focus:outline-none focus:ring-1 focus:ring-canopy-700 sm:min-h-0 sm:text-xs ${
                    validationError && list.required && !selectedModifiers[list.id]
                      ? "border-terracotta-600 ring-1 ring-terracotta-600"
                      : "border-crema-300"
                  }`}
                >
                  <option value="">
                    {list.required
                      ? `Select ${list.name} (Required)...`
                      : `No ${list.name} preference`}
                  </option>
                  {list.modifiers.map((mod) => (
                    <option key={mod.id} value={mod.id}>
                      {mod.name}
                      {mod.priceCents > 0
                        ? ` (+${formatCurrency(mod.priceCents)})`
                        : ""}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}

          {validationError && (
            <p
              role="alert"
              data-testid={`validation-error-${product.slug}`}
              className="flex items-center gap-1.5 text-xs font-medium text-terracotta-600"
            >
              <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
              {validationError}
            </p>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isSoldOut}
              onClick={handleAddToCart}
              data-testid={`add-to-cart-${product.slug}`}
              className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-espresso-950 px-4 py-2.5 text-xs font-semibold uppercase tracking-widest text-crema-50 transition hover:bg-canopy-800 disabled:cursor-not-allowed disabled:bg-espresso-700/40 disabled:text-espresso-800/60"
            >
              {isSoldOut ? (
                "Sold Out"
              ) : justAdded ? (
                <>
                  <Check className="h-4 w-4" />
                  Added to Bag
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  {product.category.slug === "cafe-menu"
                    ? "Add to Order"
                    : "Add to Bag"}{" "}
                  • {formatCurrency(unitPriceCents)}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
