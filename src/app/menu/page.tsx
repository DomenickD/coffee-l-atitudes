import { MenuJump } from "@/components/MenuJump";
import { DrinkFinder } from "@/components/DrinkFinder";
import { menuDrinks } from "@/lib/drinks";
import React from "react";
import {
  Clock,
  Coffee,
  Cookie,
  ExternalLink,
  FileDown,
  MapPin,
  Phone,
  Sparkles,
  Sun,
  Utensils,
} from "lucide-react";
import { getCafeMenuProducts } from "@/lib/square/catalog";
import { ProductCard } from "@/components/products/ProductCard";
import {
  STORE_ADDRESS,
  STORE_GOOGLE_MAPS_URL,
  STORE_PHONE,
  STORE_PHONE_HREF,
} from "@/lib/square/client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Tampa Café Menu & Local Pick-Up | Coffee Latitudes",
  description:
    "Order handcrafted espresso drinks, Tampa Cuban coffee, seasonal specials, breakfast sandwiches on NY bagels, pressed subs, and house-made NY crumb cake for local Tampa pick-up.",
};

function SectionIcon({ title }: { title: string }) {
  const lower = title.toLowerCase();
  if (lower.includes("special")) return <Sparkles className="h-5 w-5" />;
  if (lower.includes("morning")) return <Sun className="h-5 w-5" />;
  if (lower.includes("afternoon")) return <Utensils className="h-5 w-5" />;
  if (lower.includes("dessert")) return <Cookie className="h-5 w-5" />;
  return <Coffee className="h-5 w-5" />;
}

function sectionSubtitle(title: string): string {
  const lower = title.toLowerCase();
  if (lower.includes("special")) return "House Seasonal Creations";
  if (lower.includes("morning")) return "Hot Breakfast on Imported NY Bagels";
  if (lower.includes("afternoon")) return "Chef-Crafted Pressed Sandwiches & Subs";
  if (lower.includes("dessert")) return "House-Baked Daily Treats";
  return "Pulled & Brewed Fresh to Order";
}

export default async function MenuPage() {
  const { sections, products } = await getCafeMenuProducts();
  const drinks = menuDrinks(products);

  return (
    <div className="pt-20">
      {/* Page Banner */}
      <section
        id="pickup"
        className="scroll-mt-24 roastery-wall bg-espresso-950 py-7 text-crema-50 sm:py-10"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-crema-300 sm:tracking-[0.3em]">
            Tampa Neighborhood Café &amp; Roastery • Local Pick-Up Bar
          </p>
          <h1 className="mt-2 font-serif text-[clamp(1.85rem,4.5vw,3rem)] font-semibold leading-tight tracking-tight text-white">
            Café Menu &amp; Local Pick-Up
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-crema-200/85">
            From a morning cortado to a pressed sub at lunch, order ahead and
            pick up at our Tampa café.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-crema-200">
            <a
              href={STORE_GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 transition hover:border-crema-300 hover:text-white"
            >
              <MapPin className="h-4 w-4 text-crema-300" />
              <span className="underline decoration-crema-400/50 underline-offset-2">
                {STORE_ADDRESS}
              </span>
              <ExternalLink className="h-3 w-3 opacity-80" />
            </a>
            <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2">
              <Clock className="h-4 w-4 text-crema-300" />
              Mon–Fri 7am–6pm • Sat 8am–5pm • Sun 9am–5pm
            </span>
            <a
              href={STORE_PHONE_HREF}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 transition hover:border-crema-300 hover:text-white"
            >
              <Phone className="h-4 w-4 text-crema-300" />
              {STORE_PHONE}
            </a>
            <a
              href="https://www.coffeelatitudes.com/uploads/b/dd23eea0-f8c4-11ed-9262-fb268d373e01/81be7930-b33f-11ef-a7e9-1f75202ee1b2.pdf"
              target="_blank"
              rel="noopener noreferrer"
              data-testid="download-pdf-menu-link"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-crema-300/40 bg-terracotta-600/90 px-4 py-2 font-semibold text-white transition hover:bg-terracotta-500"
            >
              <FileDown className="h-4 w-4" />
              View Café Menu (PDF)
            </a>
          </div>
        </div>
      </section>

      {/* Jump-to-Section Bar */}
      {sections.length > 0 && (
        <div className="sticky top-20 z-30 border-b border-crema-200 bg-crema-50/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8">
            <span className="mr-1 hidden xl:inline whitespace-nowrap font-mono text-[11px] uppercase tracking-widest text-espresso-600">
              Jump to:
            </span>
            {drinks.length > 0 && (
              <a href="#drink-finder" className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full bg-canopy-800 px-4 text-xs font-semibold text-white">
                <Sparkles size={15} /> Find your drink
              </a>
            )}
            <MenuJump sections={sections.map(({ slug, title }) => ({ slug, title }))} />
            {sections.map((section) => (
              <a
                key={section.slug}
                href={`#${section.slug}`}
                className="hidden xl:inline-flex min-h-11 items-center whitespace-nowrap rounded-full border border-crema-300 bg-white px-4 py-2 text-xs font-semibold text-espresso-900 transition hover:border-espresso-950 hover:bg-espresso-950 hover:text-crema-50 sm:py-1.5"
              >
                {section.title} ({section.items.length})
              </a>
            ))}
          </div>
        </div>
      )}

      <DrinkFinder drinks={drinks} />

      {/* Dynamic Square Café Sections */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-16">
          {sections.map((section, idx) => (
            <section
              key={section.slug}
              id={section.slug}
              data-testid={`menu-section-${section.slug}`}
              className={`scroll-mt-40 ${
                idx > 0 ? "border-t border-crema-200 pt-14" : ""
              }`}
            >
              <div className="mb-8 flex items-center gap-3">
                <span
                  className={`rounded-xl p-2.5 ${
                    idx % 2 === 0
                      ? "bg-espresso-950 text-crema-200"
                      : "bg-terracotta-600 text-crema-50"
                  }`}
                >
                  <SectionIcon title={section.title} />
                </span>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-canopy-700">
                    {sectionSubtitle(section.title)}
                  </p>
                  <h2 className="font-serif text-2xl font-semibold text-espresso-950 sm:text-3xl">
                    {section.title}
                  </h2>
                </div>
              </div>

              <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {section.items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
