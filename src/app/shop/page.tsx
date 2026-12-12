import React, { Suspense } from "react";
import { Package, ShieldCheck, Store, Truck } from "lucide-react";
import { getShopProducts } from "@/lib/square/catalog";
import { buildOriginLookupBySquareItemId } from "@/lib/origins";
import { ShopCatalogClient } from "@/components/products/ShopCatalogClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Shop Bagged Coffee, Subscriptions & Gear | Coffee Latitudes",
  description:
    "Small-batch single-origin bagged coffee, blends, decaf, subscriptions, and brewing gear roasted in Tampa, FL. Free shipping over $55 or local Tampa store pickup.",
};

export default async function ShopPage() {
  const products = await getShopProducts();
  const originLookup = buildOriginLookupBySquareItemId();

  return (
    <div className="pt-20">
      <section className="bg-espresso-950 py-12 text-crema-50 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-crema-300 sm:tracking-[0.3em]">
            Small-Batch Tampa Roastery • Powered by Square
          </p>
          <h1 className="mt-2 font-serif text-[clamp(1.85rem,4.5vw,3rem)] font-semibold leading-tight tracking-tight text-white">
            Bagged Coffee, Subscriptions &amp; Gear
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-crema-200/85">
            Select your preferred bag size and custom grind—Whole Bean, Coarse
            (French Press), Medium (Drip), or Fine (Espresso). Shipped fresh or
            ready for local Tampa store pick-up.
          </p>

          <div className="mt-8 flex flex-wrap gap-3 text-xs text-crema-200">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2">
              <Truck className="h-4 w-4 text-crema-300" />
              Free Shipping Over $55
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2">
              <Store className="h-4 w-4 text-crema-300" />
              Local Tampa Store Pickup
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2">
              <Package className="h-4 w-4 text-crema-300" />
              12oz &amp; 5lb Roaster Bags
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2">
              <ShieldCheck className="h-4 w-4 text-crema-300" />
              Live Square Inventory &amp; Checkout
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="py-12 text-center text-sm text-espresso-700">
              Loading roastery catalog...
            </div>
          }
        >
          <ShopCatalogClient products={products} originLookup={originLookup} />
        </Suspense>
      </section>
    </div>
  );
}
