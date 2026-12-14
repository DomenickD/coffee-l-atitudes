"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { projectLatLng } from "@/lib/origins/parser";
import { EnrichedOrigin } from "@/lib/origins/types";
import { WorldMapSvg } from "./WorldMapSvg";

interface HomeOriginsMapProps {
  origins: EnrichedOrigin[];
  embedded?: boolean;
}

/**
 * Interactive Coffee Belt origins map for the Home page.
 * Clicking or tapping any pin navigates directly to that origin's story and
 * matching coffees (`/origins/<slug>`). Uses >=36px touch targets and
 * `touch-pan-y` so mobile scrolling is never trapped.
 */
export function HomeOriginsMap({ origins, embedded }: HomeOriginsMapProps) {
  const defaultSlug =
    origins.find((o) => o.featured)?.slug || origins[0]?.slug || null;
  const [activeSlug, setActiveSlug] = useState<string | null>(defaultSlug);

  const activeOrigin =
    origins.find((o) => o.slug === activeSlug) || origins[0] || null;

  return (
    <div
      data-testid="home-origins-interactive-map"
      className="overflow-hidden rounded-3xl border border-white/15 bg-espresso-900 shadow-2xl"
    >
      {/* Interactive SVG Map Frame */}
      <div className="relative aspect-[2/1] w-full touch-pan-y">
        <WorldMapSvg
          origins={origins}
          selectedSlug={activeSlug}
          showStaticPins={false}
          showLabels={true}
          className="h-full w-full"
        />

        {/* Clickable / Tappable Origin Pins */}
        <div className="absolute inset-0">
          {origins.map((origin) => {
            const pt = projectLatLng(origin.lat, origin.lng);
            const leftPct = (pt.x / 1000) * 100;
            const topPct = (pt.y / 500) * 100;
            const isActive = origin.slug === activeSlug;

            return (
              <div
                key={origin.slug}
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                  isActive
                    ? "z-30"
                    : origin.featured
                      ? "z-20"
                      : "z-10 hover:z-30"
                }`}
              >
                <Link target={embedded ? "_blank" : undefined} rel="noopener noreferrer"
                  href={`/origins/${origin.slug}`}
                  data-testid={`home-map-pin-${origin.slug}`}
                  aria-label={`Explore ${origin.region}, ${origin.country}`}
                  onMouseEnter={() => setActiveSlug(origin.slug)}
                  onFocus={() => setActiveSlug(origin.slug)}
                  className="group relative flex h-9 w-9 items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-crema-100 focus:ring-offset-2 focus:ring-offset-espresso-950 sm:h-10 sm:w-10"
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="hotspot-pulse-ring pointer-events-none absolute inset-1 rounded-full border-2 border-terracotta-400"
                    />
                  )}
                  <span
                    className={`block rounded-full border-2 border-espresso-950 shadow-md transition-transform duration-200 ${
                      isActive
                        ? "h-3.5 w-3.5 scale-125 bg-terracotta-500 ring-2 ring-crema-50 sm:h-4 sm:w-4"
                        : origin.isOutOfSeason
                          ? "h-2.5 w-2.5 bg-crema-400/80 group-hover:scale-125 sm:h-3 sm:w-3"
                          : origin.featured
                            ? "h-3 w-3 bg-terracotta-500 ring-2 ring-crema-200/70 group-hover:scale-125 sm:h-3.5 sm:w-3.5"
                            : "h-2.5 w-2.5 bg-crema-50 group-hover:scale-125 group-hover:bg-terracotta-400 sm:h-3 sm:w-3"
                    }`}
                  />
                </Link>

                {/* Desktop Hover / Focus Tooltip */}
                {isActive && (
                  <div
                    role="tooltip"
                    className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/15 bg-espresso-950/95 px-2.5 py-1 text-[11px] font-medium text-crema-50 shadow-lg backdrop-blur-sm sm:block"
                  >
                    <span className="font-semibold text-white">
                      {origin.country}
                    </span>{" "}
                    <span className="text-crema-300">· {origin.region}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Origin Status Bar + Full Map Link */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-espresso-950/90 px-4 py-3 text-xs text-crema-200 sm:px-5">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 flex-shrink-0 text-terracotta-400" />
          {activeOrigin ? (
            <span>
              <strong className="text-white">{activeOrigin.country}</strong> ·{" "}
              {activeOrigin.region} (
              {activeOrigin.distanceToTampaMiles.toLocaleString()} mi to Tampa)
            </span>
          ) : (
            <span>{origins.length} Coffee Belt origins linked to Tampa</span>
          )}
        </span>
        <Link target={embedded ? "_blank" : undefined} rel="noopener noreferrer"
          href="/origins"
          className="inline-flex min-h-11 items-center gap-1 font-semibold text-crema-100 transition hover:text-terracotta-400"
        >
          Full Interactive Map
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Mobile Touch-Friendly Origin Quick-Tap Strip */}
      <div className="border-t border-white/10 bg-espresso-950/75 px-4 py-3 md:hidden">
        <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-crema-300">
          Tap an origin to view its story &amp; coffees
        </p>
        <div className="flex flex-wrap gap-2">
          {origins.map((origin) => (
            <Link target={embedded ? "_blank" : undefined} rel="noopener noreferrer"
              key={origin.slug}
              href={`/origins/${origin.slug}`}
              className="inline-flex min-h-11 items-center rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-medium text-crema-100 transition hover:border-terracotta-400 hover:bg-terracotta-600/30"
            >
              {origin.country}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
