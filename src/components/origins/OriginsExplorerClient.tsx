"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Compass,
  MapPin,
  Mountain,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { EnrichedOrigin, OriginContinent } from "@/lib/origins/types";
import { formatCurrency } from "@/lib/pricing";

const CoffeeBeltMap = dynamic(
  () => import("./CoffeeBeltMap").then((mod) => mod.CoffeeBeltMap),
  {
    ssr: false,
    loading: () => (
      <div className="aspect-[2/1] w-full animate-pulse rounded-3xl border border-crema-300/30 bg-espresso-950" />
    ),
  }
);

interface OriginsExplorerClientProps {
  origins: EnrichedOrigin[];
}

const CONTINENT_TABS: Array<{ slug: "all" | OriginContinent; label: string }> = [
  { slug: "all", label: "All Origins" },
  { slug: "americas", label: "Central & South America" },
  { slug: "africa", label: "Africa" },
  { slug: "asia-arabia", label: "Asia & Arabia" },
];

export function OriginsExplorerClient({ origins }: OriginsExplorerClientProps) {
  const searchParams = useSearchParams();
  const initialSlug = searchParams.get("origin");

  const [selectedSlug, setSelectedSlug] = useState<string | null>(initialSlug);
  const [activeContinent, setActiveContinent] = useState<
    "all" | OriginContinent
  >("all");

  useEffect(() => {
    if (initialSlug) {
      setSelectedSlug(initialSlug);
    }
  }, [initialSlug]);

  // Also support `/origins#<slug>` hash routing: select & highlight matching card
  useEffect(() => {
    const syncFromHash = () => {
      const hashSlug = window.location.hash.replace(/^#/, "").trim();
      if (!hashSlug) return;
      if (origins.some((o) => o.slug === hashSlug)) {
        setSelectedSlug(hashSlug);
        const card = document.getElementById(hashSlug);
        if (card) {
          card.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [origins]);

  const filteredOrigins = useMemo(() => {
    if (activeContinent === "all") return origins;
    return origins.filter((o) => o.continent === activeContinent);
  }, [origins, activeContinent]);

  return (
    <div className="space-y-14">
      {/* Interactive Coffee-Belt Map */}
      <CoffeeBeltMap
        origins={filteredOrigins}
        selectedSlug={selectedSlug}
        onSelect={setSelectedSlug}
      />

      {/* Accessible Filterable Directory (Primary Navigation for Keyboard & Mobile) */}
      <section aria-labelledby="origins-directory-heading">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.26em] text-canopy-700">
              Explore by Region
            </p>
            <h2
              id="origins-directory-heading"
              className="mt-1 font-serif text-2xl font-semibold text-espresso-950 sm:text-3xl"
            >
              Every Origin on Our Map
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter origins by continent"
            className="flex flex-wrap gap-2"
          >
            {CONTINENT_TABS.map((tab) => {
              const active = activeContinent === tab.slug;
              return (
                <button
                  key={tab.slug}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`continent-tab-${tab.slug}`}
                  onClick={() => {
                    setActiveContinent(tab.slug);
                    if (
                      selectedSlug &&
                      tab.slug !== "all" &&
                      !origins.some(
                        (o) =>
                          o.slug === selectedSlug && o.continent === tab.slug
                      )
                    ) {
                      setSelectedSlug(null);
                    }
                  }}
                  className={`min-h-[44px] rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition sm:min-h-0 ${
                    active
                      ? "bg-espresso-950 text-crema-50 shadow-sm"
                      : "border border-crema-300 bg-white text-espresso-800 hover:border-espresso-900"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredOrigins.map((origin) => {
            const product = origin.primaryProduct;
            const isSelected = selectedSlug === origin.slug;

            return (
              <article
                key={origin.slug}
                id={origin.slug}
                data-testid={`origin-list-card-${origin.slug}`}
                className={`flex scroll-mt-28 flex-col rounded-2xl border bg-white p-5 shadow-sm transition sm:p-6 ${
                  isSelected
                    ? "border-terracotta-500 ring-2 ring-terracotta-500/25"
                    : "border-crema-200 hover:shadow-md"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-canopy-700">
                        {origin.country}
                      </span>
                      {origin.featured && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-terracotta-600 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                          <Sparkles className="h-2.5 w-2.5" />
                          Story
                        </span>
                      )}
                      {origin.isOutOfSeason && (
                        <span className="rounded-full bg-crema-200 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-espresso-800">
                          Out of Season
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 font-serif text-xl font-semibold text-espresso-950">
                      {origin.region}
                    </h3>
                    {origin.producer && (
                      <p className="mt-0.5 text-xs font-medium text-espresso-700">
                        {origin.producer}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSlug(origin.slug);
                      window.scrollTo({ top: 140, behavior: "smooth" });
                    }}
                    aria-label={`Highlight ${origin.region}, ${origin.country} on map`}
                    className="inline-flex items-center gap-1 rounded-full border border-crema-300 bg-crema-50 px-2.5 py-1 text-[11px] font-semibold text-espresso-800 transition hover:border-terracotta-500 hover:text-terracotta-600"
                  >
                    <MapPin className="h-3 w-3" />
                    Map
                  </button>
                </div>

                {origin.storyHeadline && (
                  <p className="mt-3 font-serif text-sm italic text-terracotta-600">
                    “{origin.storyHeadline}”
                  </p>
                )}

                <dl className="mt-4 grid grid-cols-2 gap-2 border-y border-crema-200 py-3 text-xs">
                  <div>
                    <dt className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-espresso-600">
                      <Compass className="h-3 w-3 text-terracotta-600" />
                      To Tampa
                    </dt>
                    <dd className="mt-0.5 font-semibold text-espresso-950">
                      {origin.distanceToTampaMiles.toLocaleString()} mi
                    </dd>
                  </div>
                  {origin.altitudeFt && (
                    <div>
                      <dt className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-espresso-600">
                        <Mountain className="h-3 w-3 text-canopy-700" />
                        Altitude
                      </dt>
                      <dd className="mt-0.5 font-semibold text-espresso-950">
                        {origin.altitudeFt.toLocaleString()} ft
                      </dd>
                    </div>
                  )}
                  {origin.process && (
                    <div>
                      <dt className="text-[10px] uppercase tracking-wider text-espresso-600">
                        Process
                      </dt>
                      <dd className="mt-0.5 font-medium text-espresso-900">
                        {origin.process}
                      </dd>
                    </div>
                  )}
                  {origin.variety && origin.variety.length > 0 && (
                    <div>
                      <dt className="text-[10px] uppercase tracking-wider text-espresso-600">
                        Variety
                      </dt>
                      <dd className="mt-0.5 font-medium text-espresso-900">
                        {origin.variety.join(", ")}
                      </dd>
                    </div>
                  )}
                </dl>

                {origin.tastingNotes && origin.tastingNotes.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {origin.tastingNotes.map((note) => (
                      <span
                        key={note}
                        className="rounded-full bg-crema-100 px-2.5 py-0.5 text-[11px] font-medium text-espresso-800"
                      >
                        {note}
                      </span>
                    ))}
                  </div>
                )}

                {origin.certifications && origin.certifications.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {origin.certifications.map((cert) => (
                      <span
                        key={cert}
                        className="rounded-full border border-canopy-600/30 bg-canopy-800/5 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-canopy-800"
                      >
                        {cert}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                  {origin.story ? (
                    <Link
                      href={`/origins/${origin.slug}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-espresso-950 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-crema-50 transition hover:bg-canopy-800"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      Read Story
                    </Link>
                  ) : (
                    <Link
                      href={`/origins/${origin.slug}`}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-full border border-crema-300 bg-crema-50 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-espresso-900 transition hover:border-espresso-900"
                    >
                      Details
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}

                  {!origin.isOutOfSeason && product ? (
                    <Link
                      href={`/shop/${product.slug}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-espresso-900 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-espresso-950 transition hover:bg-espresso-950 hover:text-crema-50"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Shop • {formatCurrency(product.priceCents)}
                    </Link>
                  ) : (
                    <span className="inline-flex flex-1 items-center justify-center rounded-full bg-crema-100 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-espresso-600">
                      Out of Season
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
