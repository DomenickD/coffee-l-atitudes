"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Clock,
  ShoppingBag,
} from "lucide-react";
import {
  CartModifierSelection,
  useCart,
} from "@/components/cart/CartContext";
import { formatCurrency } from "@/lib/pricing";
import { NormalizedProduct } from "@/lib/square/types";

interface OriginBuyBoxProps {
  product: NormalizedProduct | null;
  isOutOfSeason: boolean;
  originName: string;
}

/**
 * Reuses the Square CartContext right on /origins/[slug] so visitors can
 * pick Grind Size and Add to Bag straight from the story page.
 * Out-of-season items never link to the cart.
 */
export function OriginBuyBox({
  product,
  isOutOfSeason,
  originName,
}: OriginBuyBoxProps) {
  const { addItem } = useCart();

  const defaultVarIdx = product
    ? Math.max(
        0,
        product.variations.findIndex((v) => v.inventoryStatus !== "SOLD_OUT")
      )
    : 0;
  const [selectedVarIdx, setSelectedVarIdx] = useState(defaultVarIdx);
  const [selectedModifiers, setSelectedModifiers] = useState<
    Record<string, string>
  >({});
  const [validationError, setValidationError] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);

  if (isOutOfSeason || !product) {
    return (
      <div
        data-testid="origin-out-of-season-box"
        className="rounded-3xl border border-crema-300 bg-crema-100/80 p-6"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-espresso-900/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-espresso-800">
          <Clock className="h-3.5 w-3.5" />
          Out of Season
        </span>
        <h3 className="mt-3 font-serif text-xl font-semibold text-espresso-950">
          {originName} is currently out of season
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-espresso-800">
          Specialty micro-lots follow the harvest calendar. Sign up in our
          footer newsletter to hear first when this origin returns to the Tampa
          roaster, or explore coffees currently in stock.
        </p>
        <div className="mt-5">
          <Link
            href="/shop?category=bagged-coffee"
            className="inline-flex items-center gap-2 rounded-full bg-espresso-950 px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-crema-50 transition hover:bg-canopy-800"
          >
            Browse In-Season Coffees
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    );
  }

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

  const unitPriceCents =
    selectedVariation.priceCents +
    resolvedModifiers.reduce((sum, m) => sum + m.priceCents, 0);

  function handleAddToBag() {
    if (!product || !selectedVariation) return;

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
      quantity: 1,
      modifiers: resolvedModifiers,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  }

  return (
    <div
      data-testid="origin-buy-box"
      className="rounded-3xl border border-crema-200 bg-white p-6 shadow-md"
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-terracotta-600">
        Taste This Origin
      </p>
      <div className="mt-2 flex items-start justify-between gap-3">
        <h3 className="font-serif text-xl font-semibold text-espresso-950">
          {product.name}
        </h3>
        <span className="whitespace-nowrap font-serif text-xl font-semibold text-espresso-950">
          {formatCurrency(unitPriceCents)}
        </span>
      </div>

      {product.roastLevel && (
        <p className="mt-1 text-xs font-medium text-espresso-700">
          {product.roastLevel === "Decaf"
            ? "Decaf"
            : `${product.roastLevel} Roast`}{" "}
          • Free shipping over $55 or Tampa store pickup
        </p>
      )}

      {/* Variations */}
      {product.variations.length > 1 && (
        <div className="mt-4">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-espresso-700">
            Bag Size
          </span>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {product.variations.map((v, idx) => (
              <button
                key={v.id}
                type="button"
                disabled={v.inventoryStatus === "SOLD_OUT"}
                onClick={() => setSelectedVarIdx(idx)}
                className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  idx === selectedVarIdx
                    ? "border-espresso-950 bg-espresso-950 text-crema-50"
                    : "border-crema-300 bg-crema-50 text-espresso-800 hover:border-espresso-800"
                }`}
              >
                {v.name} ({formatCurrency(v.priceCents)})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Required Grind Size selector */}
      {product.modifierLists.map((list) => (
        <div key={list.id} className="mt-4">
          <label
            htmlFor={`origin-buy-${list.id}`}
            className="block text-[11px] font-semibold uppercase tracking-wider text-espresso-700"
          >
            {list.name}
            {list.required && (
              <span className="ml-1 text-terracotta-600">*</span>
            )}
          </label>
          <select
            id={`origin-buy-${list.id}`}
            data-testid="origin-buy-grind-select"
            value={selectedModifiers[list.id] ?? ""}
            onChange={(e) => {
              setSelectedModifiers((prev) => ({
                ...prev,
                [list.id]: e.target.value,
              }));
              setValidationError(null);
            }}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-crema-300 bg-crema-50 px-3 py-2.5 text-base font-medium text-espresso-950 focus:border-canopy-700 focus:outline-none focus:ring-1 focus:ring-canopy-700 sm:text-xs"
          >
            <option value="">
              {list.required
                ? `Select ${list.name} (Required)...`
                : `Optional ${list.name}`}
            </option>
            {list.modifiers.map((mod) => (
              <option key={mod.id} value={mod.id}>
                {mod.name}
              </option>
            ))}
          </select>
        </div>
      ))}

      {validationError && (
        <p
          role="alert"
          data-testid="origin-buy-error"
          className="mt-3 flex items-center gap-1.5 text-xs font-medium text-terracotta-600"
        >
          <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
          {validationError}
        </p>
      )}

      <div className="mt-5 space-y-2.5">
        <button
          type="button"
          onClick={handleAddToBag}
          data-testid="origin-buy-add-to-bag"
          className="flex w-full items-center justify-center gap-2 rounded-full bg-espresso-950 px-5 py-3 text-xs font-semibold uppercase tracking-widest text-crema-50 transition hover:bg-canopy-800"
        >
          {justAdded ? (
            <>
              <Check className="h-4 w-4" />
              Added to Bag
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" />
              Add to Bag • {formatCurrency(unitPriceCents)}
            </>
          )}
        </button>
        <Link
          href={`/shop/${product.slug}`}
          className="flex w-full items-center justify-center gap-1 text-xs font-semibold text-terracotta-600 hover:text-espresso-950"
        >
          View full product page
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
