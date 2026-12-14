import { CoffeeFinder } from "@/components/products/CoffeeFinder";
import { coffeeOptions } from "@/lib/coffee-match";
import React, { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Coffee,
  Compass,
  Flame,
  Moon,
  Package,
  RefreshCw,
  Sparkles,
  Sun,
} from "lucide-react";
import {
  HERO_CONFIG,
  HOME_CONFIG,
  WHY_COFFEE_LATITUDES_CONTENT,
} from "@/config/siteConfig";
import { getFarmLots } from "@/lib/farm-lots";
import { getCatalog, getMonthlyFeaturedOfferings } from "@/lib/square/catalog";
import { getVerifiedOrigins } from "@/lib/origins";
import { HeroPointingStage } from "@/components/hero/HeroPointingStage";
import { HomeOriginsMap } from "@/components/origins/HomeOriginsMap";
import { LotTrackerCard } from "@/components/traceability/LotTrackerCard";
import { ProductCard } from "@/components/products/ProductCard";
import { NewsletterSignupBand } from "@/components/newsletter/NewsletterSignupBand";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [farmLots, catalog] = await Promise.all([
    HOME_CONFIG.showHarvestLotsSection ? getFarmLots() : Promise.resolve([]),
    getCatalog(),
  ]);

  const verifiedOrigins = await getVerifiedOrigins(catalog.products);
  const monthlyFeatured = await getMonthlyFeaturedOfferings(catalog.products);
  const featuredOrigins = verifiedOrigins.filter((o) => o.featured);

  const roastLevels = [
    {
      slug: "light",
      title: "Light Roast",
      subtitle: "Bright, floral & origin-forward",
      description:
        "Delicate aromatics, citrus clarity, and vibrant fruit notes—like Nicaragua Josefina & Mario, Ethiopia Sidamo-Guji, and Flower Power Blend.",
      icon: Sun,
      gradient: "from-amber-900/90 via-terracotta-600/85 to-crema-500/80",
    },
    {
      slug: "medium",
      title: "Medium Roast",
      subtitle: "Balanced sweetness & silky body",
      description:
        "Caramelized honey sweetness with cocoa and stone-fruit balance—showcasing Guatemala Huehuetenango, Costa Rica Tarrazú, and Yemen Haraz.",
      icon: Flame,
      gradient: "from-espresso-800 via-espresso-700 to-terracotta-600/90",
    },
    {
      slug: "dark",
      title: "Dark Roast",
      subtitle: "Bold, smoky & syrupy espresso",
      description:
        "Deep bittersweet cacao, molasses richness, and heavy crema—featuring El-Jefe Espresso, Tarrazú Dark, and Honduras After Dark FTO.",
      icon: Moon,
      gradient: "from-espresso-950 via-espresso-900 to-espresso-800",
    },
  ];

  return (
    <>
      {/* Compact Pointing-Button Hero Stage (Scaffolded for Olga & James Photo) */}
      <Suspense
        fallback={
          <div className="brick-wall-fallback min-h-[540px] w-full bg-espresso-950" />
        }
      >
        <HeroPointingStage />
      </Suspense>

      {/* Why Coffee Latitudes — Brand Mission & Storytelling Section */}
      <section
        aria-labelledby="why-coffee-latitudes-heading"
        data-testid="why-coffee-latitudes-section"
        className="border-b border-crema-200 bg-crema-100/75"
      >
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-mono text-xs uppercase tracking-[0.26em] text-terracotta-600">
              {WHY_COFFEE_LATITUDES_CONTENT.eyebrow}
            </p>
            <h2
              id="why-coffee-latitudes-heading"
              className="mt-2.5 font-serif text-[clamp(1.75rem,3.8vw,2.75rem)] font-semibold leading-tight tracking-tight text-espresso-950"
            >
              {WHY_COFFEE_LATITUDES_CONTENT.heading}
            </h2>
            {!HERO_CONFIG.keepBeBoldHeadline && (
              <p className="mt-2 font-serif text-lg italic text-terracotta-600 sm:text-xl">
                {HERO_CONFIG.beBoldHeadline}
              </p>
            )}
            <p className="mt-4 text-base font-medium leading-relaxed text-espresso-950 sm:text-lg">
              {WHY_COFFEE_LATITUDES_CONTENT.lead}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-espresso-800 sm:text-base">
              {WHY_COFFEE_LATITUDES_CONTENT.body}
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {WHY_COFFEE_LATITUDES_CONTENT.highlights.map((item) => (
              <div
                key={item.title}
                className="border-t border-crema-300 px-3 pt-5 text-center"
              >
                <h3 className="font-serif text-lg font-semibold text-espresso-950">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-espresso-800">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#coffee-finder" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-canopy-800 px-6 text-xs font-semibold uppercase tracking-widest text-white hover:bg-canopy-700"><Sparkles size={16}/> Find your coffee</a>
            <Link
              href="/about"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-espresso-900 px-6 py-2.5 text-xs font-semibold uppercase tracking-widest text-espresso-950 transition hover:bg-espresso-950 hover:text-crema-50"
            >
              Read Our Full Story
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* This Month's Featured Offering — Strictly 3-Slot Showcase (1 Coffee Bag, 1 Food Special, 1 Drink) */}
      <section
        aria-labelledby="monthly-featured-heading"
        data-testid="monthly-featured-section"
        className="border-b border-crema-200 bg-crema-50 py-14 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.26em] text-terracotta-600">
                Roastery &amp; Bar Highlights
              </p>
              <h2
                id="monthly-featured-heading"
                className="mt-2 font-serif text-[clamp(1.75rem,3.6vw,2.5rem)] font-semibold leading-tight tracking-tight text-espresso-950"
              >
                This Month&apos;s Featured Offering
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-espresso-800 sm:text-base">
                A bag to brew at home, a bite from the kitchen and a drink from the bar.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/menu#pickup"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-espresso-950 px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-crema-50 transition hover:bg-canopy-800"
              >
                Café Menu
              </Link>
              <Link href="/menu#drink-finder" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-canopy-800 px-5 text-xs font-semibold uppercase tracking-widest text-white hover:bg-canopy-700">
                <Sparkles size={16} /> Find your drink
              </Link>
              <Link
                href="/shop"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-espresso-900 px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-espresso-950 transition hover:bg-espresso-950 hover:text-crema-50"
              >
                Shop All Coffee
              </Link>
            </div>
          </div>

          <div
            data-testid="monthly-featured-grid"
            className="mt-10 grid grid-cols-1 gap-7 lg:grid-cols-3"
          >
            {monthlyFeatured.map((item) => (
              <ProductCard
                key={item.slot}
                product={item.product}
                featuredCategoryBadge={item.categoryBadge}
                featuredSlot={item.slot}
              />
            ))}
          </div>
        </div>
      </section>

      <CoffeeFinder coffees={coffeeOptions(catalog.products)} />

      {/* Shop by Roast Level */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.26em] text-canopy-700">
              Roasted Fresh in Small Batches
            </p>
            <h2 className="mt-2 font-serif text-[clamp(1.75rem,3.6vw,2.5rem)] font-semibold leading-tight tracking-tight text-espresso-950">
              Shop by Roast Level
            </h2>
          </div>
          <Link
            href="/shop?category=bagged-coffee&roast=decaf"
            className="inline-flex min-h-[40px] items-center text-xs font-semibold uppercase tracking-widest text-terracotta-600 hover:text-espresso-950"
          >
            Looking for Decaf? Browse Peruvian Decaf →
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:mt-10 md:grid-cols-3 md:gap-6">
          {roastLevels.map((roast) => {
            const Icon = roast.icon;
            return (
              <Link
                key={roast.slug}
                href={`/shop?category=bagged-coffee&roast=${roast.slug}`}
                className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${roast.gradient} p-6 text-crema-50 shadow-md transition hover:-translate-y-1 hover:shadow-xl sm:p-8`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
                    <Icon className="h-5 w-5 text-crema-200" />
                  </span>
                  <ArrowRight className="h-5 w-5 text-crema-200/75 transition-transform group-hover:translate-x-1" />
                </div>
                <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.22em] text-crema-200/80">
                  {roast.subtitle}
                </p>
                <h3 className="mt-1.5 font-serif text-2xl font-semibold text-white">
                  {roast.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-crema-100/85">
                  {roast.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Taste the Coffee Belt — Interactive Origins Map + Featured Origin Stories */}
      <section
        data-testid="taste-coffee-belt-section"
        className="border-t border-crema-200 bg-espresso-950 py-14 text-crema-50 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.24em] text-terracotta-400">
                <Compass className="h-4 w-4 flex-shrink-0" />
                23.5° N — 23.5° S • Origins Map &amp; Stories
              </p>
              <h2 className="mt-2 font-serif text-[clamp(1.75rem,3.6vw,2.5rem)] font-semibold leading-tight tracking-tight text-white">
                Taste the Coffee Belt
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-crema-200/85 sm:text-base">
                Every single-origin bag we roast in Tampa carries a real place
                and the hands that harvested it. Click any pin on our Coffee
                Belt map to read the story behind the beans and shop that
                origin.
              </p>
            </div>
            <Link
              href="/origins"
              data-testid="home-explore-origins-btn"
              className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full bg-terracotta-500 px-6 py-3 text-xs font-semibold uppercase tracking-widest text-white transition hover:bg-terracotta-400 md:self-auto"
            >
              Explore All Origins
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Interactive SVG Map + Featured Story Cards */}
          <div className="mt-8 grid gap-8 sm:mt-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <HomeOriginsMap origins={verifiedOrigins} />
            </div>

            <div className="space-y-4 lg:col-span-5">
              {featuredOrigins.map((origin) => (
                <article
                  key={origin.slug}
                  data-testid={`home-featured-origin-${origin.slug}`}
                  className="rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur-sm transition hover:border-crema-300/40 hover:bg-white/10 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-crema-300">
                      {origin.country} • {origin.region}
                    </span>
                    <span className="font-mono text-[10px] text-crema-200/80">
                      {origin.distanceToTampaMiles.toLocaleString()} mi to Tampa
                    </span>
                  </div>
                  <h3 className="mt-2 font-serif text-xl font-semibold text-white">
                    {origin.storyHeadline || origin.region}
                  </h3>
                  {origin.producer && (
                    <p className="mt-1 text-xs font-medium text-crema-200">
                      {origin.producer}
                    </p>
                  )}
                  {origin.tastingNotes && origin.tastingNotes.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {origin.tastingNotes.map((note) => (
                        <span
                          key={note}
                          className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-crema-100"
                        >
                          {note}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="mt-4 flex flex-wrap items-center gap-4">
                    <Link
                      href={`/origins/${origin.slug}`}
                      className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-terracotta-400 hover:text-white"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      Read the Story
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href={`/origins?origin=${origin.slug}#${origin.slug}`}
                      className="inline-flex min-h-11 items-center text-xs font-medium text-crema-200/80 underline decoration-crema-300/40 underline-offset-2 hover:text-white"
                    >
                      Pin on Map
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <NewsletterSignupBand />

      {/* Brewers, Grinders & Subscriptions Spotlight */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          <div className="flex flex-col justify-between rounded-3xl border border-crema-200 bg-white p-6 shadow-sm sm:p-10">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-crema-100 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-espresso-800">
                <Coffee className="h-3.5 w-3.5 text-terracotta-600" />
                Home Barista Essentials
              </span>
              <h2 className="mt-4 font-serif text-2xl font-semibold text-espresso-950 sm:text-3xl">
                Brewers, Grinders &amp; Accessories
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-espresso-800 sm:text-base">
                Everything you need to brew an extraordinary cup at home—Hario
                Buono gooseneck kettles, Chemex pour-over carafes, French
                presses, 15oz CL logo mugs, and roastery headwear.
              </p>
            </div>
            <div className="mt-7">
              <Link
                href="/shop?category=merch"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-espresso-950 px-6 py-3 text-xs font-semibold uppercase tracking-widest text-crema-50 transition hover:bg-canopy-800"
              >
                <Package className="h-4 w-4" />
                Shop Merchandise &amp; Gear
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl bg-canopy-900 p-6 text-crema-50 shadow-sm sm:p-10">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-crema-200">
                <RefreshCw className="h-3.5 w-3.5 text-crema-300" />
                Biweekly &amp; Monthly Boxes
              </span>
              <h2 className="mt-4 font-serif text-2xl font-semibold text-white sm:text-3xl">
                Coffee Subscriptions &amp; Samplers
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-crema-200/90 sm:text-base">
                Never run out of freshly roasted coffee again. Pick whole bean
                or your preferred grind and receive James&apos;s curated
                single-origin selections, sampler flights, and gift boxes on
                your schedule.
              </p>
            </div>
            <div className="mt-7">
              <Link
                href="/shop?category=subscriptions"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-crema-50 px-6 py-3 text-xs font-semibold uppercase tracking-widest text-espresso-950 transition hover:bg-crema-200"
              >
                <Sparkles className="h-4 w-4" />
                Explore Subscription Boxes
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Current Harvest Lots (Modularized behind HOME_CONFIG.showHarvestLotsSection) */}
      {HOME_CONFIG.showHarvestLotsSection && farmLots.length > 0 && (
        <section
          data-testid="harvest-lots-section"
          className="border-t border-crema-200 bg-crema-100/40 py-14 sm:py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.26em] text-canopy-700">
                  <Compass className="h-4 w-4" />
                  Farm-to-Cup Traceability
                </p>
                <h2 className="mt-2 font-serif text-[clamp(1.65rem,3.4vw,2.25rem)] font-semibold leading-tight tracking-tight text-espresso-950">
                  Current Harvest Lots Across the Bean Belt
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-espresso-800 sm:text-base">
                  We share the provenance of our coffees and the stories of the
                  families who farm them—publishing lot codes, elevations,
                  cupping scores, and farm-gate details.
                </p>
              </div>
              <Link
                href="/origins"
                className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full border border-espresso-900 px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-espresso-950 transition hover:bg-espresso-950 hover:text-crema-50 md:self-auto"
              >
                Explore All Origins
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {farmLots.map((lot) => (
                <LotTrackerCard key={lot.id} lot={lot} />
              ))}
            </div>
          </div>
        </section>
      )}


    </>
  );
}
