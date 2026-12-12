"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  MapPin,
  Mountain,
  ShoppingBag,
  Sparkles,
  Sprout,
  X,
} from "lucide-react";
import { projectLatLng } from "@/lib/origins/parser";
import { EnrichedOrigin } from "@/lib/origins/types";
import { formatCurrency } from "@/lib/pricing";
import { WorldMapSvg } from "./WorldMapSvg";

interface CoffeeBeltMapProps {
  origins: EnrichedOrigin[];
  selectedSlug: string | null;
  onSelect: (slug: string | null) => void;
}

export function CoffeeBeltMap({
  origins,
  selectedSlug,
  onSelect,
}: CoffeeBeltMapProps) {
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const selectedOrigin = selectedSlug
    ? origins.find((o) => o.slug === selectedSlug) || null
    : null;

  // Close open OriginCard on Escape
  useEffect(() => {
    if (!selectedSlug) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onSelect(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedSlug, onSelect]);

  return (
    <div className="relative">
      {/* Interactive Map Frame */}
      <div
        data-testid="coffee-belt-map"
        className="relative overflow-hidden rounded-3xl border border-crema-300/30 bg-espresso-950 shadow-2xl"
      >
        <div className="relative aspect-[2/1] w-full touch-pan-y">
          <WorldMapSvg
            origins={origins}
            selectedSlug={selectedSlug}
            showStaticPins={false}
            showLabels={true}
            className="h-full w-full"
          />

          {/* Keyboard- and screen-reader-accessible Pin Overlay */}
          <div className="absolute inset-0">
            {origins.map((origin) => {
              const pt = projectLatLng(origin.lat, origin.lng);
              const leftPct = (pt.x / 1000) * 100;
              const topPct = (pt.y / 500) * 100;
              const isSelected = origin.slug === selectedSlug;
              const isHovered = origin.slug === hoveredSlug;

              const ariaLabel = [
                `${origin.country}, ${origin.region}`,
                origin.producer || null,
                origin.isOutOfSeason ? "(Out of season)" : null,
              ]
                .filter(Boolean)
                .join(" — ");

              return (
                <div
                  key={origin.slug}
                  style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                    isSelected
                      ? "z-40"
                      : origin.featured
                        ? "z-30"
                        : "z-20 hover:z-30"
                  }`}
                >
                  <button
                    type="button"
                    aria-label={ariaLabel}
                    aria-pressed={isSelected}
                    data-testid={`origin-pin-${origin.slug}`}
                    data-selected={isSelected ? "true" : "false"}
                    onClick={() =>
                      onSelect(isSelected ? null : origin.slug)
                    }
                    onMouseEnter={() => setHoveredSlug(origin.slug)}
                    onMouseLeave={() => setHoveredSlug(null)}
                    onFocus={() => setHoveredSlug(origin.slug)}
                    onBlur={() => setHoveredSlug(null)}
                    className="group relative flex h-9 w-9 items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-crema-100 focus:ring-offset-2 focus:ring-offset-espresso-950 sm:h-10 sm:w-10"
                  >
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="hotspot-pulse-ring pointer-events-none absolute inset-1 rounded-full border-2 border-terracotta-400"
                      />
                    )}
                    <span
                      className={`block rounded-full border-2 border-espresso-950 shadow-md transition-transform duration-200 ${
                        isSelected
                          ? "h-4 w-4 scale-125 bg-terracotta-500 ring-2 ring-crema-50"
                          : origin.isOutOfSeason
                            ? "h-3 w-3 bg-crema-400/80 group-hover:scale-125"
                            : origin.featured
                              ? "h-3.5 w-3.5 bg-terracotta-500 ring-2 ring-crema-200/70 group-hover:scale-125"
                              : "h-3 w-3 bg-crema-50 group-hover:scale-125 group-hover:bg-terracotta-400"
                      }`}
                    />
                  </button>

                  {/* Hover / Focus Tooltip (Desktop only; mobile opens bottom sheet on tap) */}
                  {(isHovered || isSelected) && (
                    <div
                      role="tooltip"
                      className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/15 bg-espresso-950/95 px-2.5 py-1 text-[11px] font-medium text-crema-50 shadow-lg backdrop-blur-sm sm:block"
                    >
                      <span className="font-semibold text-white">
                        {origin.country}
                      </span>{" "}
                      <span className="text-crema-300">· {origin.region}</span>
                      {origin.featured && (
                        <span className="ml-1.5 rounded bg-terracotta-600/90 px-1 py-0.5 text-[9px] uppercase tracking-wider text-white">
                          Story
                        </span>
                      )}
                      {origin.isOutOfSeason && (
                        <span className="ml-1.5 rounded bg-white/15 px-1 py-0.5 text-[9px] uppercase tracking-wider text-crema-200">
                          Out of Season
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Map Legend Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-espresso-950/95 px-4 py-3 text-[11px] text-crema-200 sm:px-6">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-terracotta-500 ring-1 ring-crema-200" />
              Featured Story
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-crema-50" />
              In-Season Origin
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-crema-400/80" />
              Out of Season
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-canopy-500 ring-1 ring-white" />
              Tampa Roastery
            </span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-crema-300">
            Click or press Enter on any pin • Esc to close
          </span>
        </div>

        {/* Desktop Floating OriginCard */}
        {selectedOrigin && (
          <div
            role="region"
            aria-label={`${selectedOrigin.country} — ${selectedOrigin.region} details`}
            data-testid="origin-card-desktop"
            className="hidden md:block absolute bottom-14 right-5 z-40 w-[380px] max-w-[calc(100%-2.5rem)] overflow-hidden rounded-2xl border border-crema-200 bg-crema-50 text-espresso-950 shadow-2xl"
          >
            <OriginCardContent
              origin={selectedOrigin}
              onClose={() => onSelect(null)}
            />
          </div>
        )}
      </div>

      {/* Mobile Bottom Sheet (<768px) */}
      {selectedOrigin && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedOrigin.country} — ${selectedOrigin.region} details`}
          data-testid="origin-card-mobile"
          className="fixed inset-0 z-50 flex items-end md:hidden"
        >
          <div
            className="fixed inset-0 bg-espresso-950/65 backdrop-blur-sm"
            onClick={() => onSelect(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 max-h-[82vh] w-full overflow-y-auto rounded-t-3xl border-t border-crema-200 bg-crema-50 text-espresso-950 shadow-2xl">
            <div className="mx-auto mt-2.5 h-1.5 w-12 rounded-full bg-crema-300" />
            <OriginCardContent
              origin={selectedOrigin}
              onClose={() => onSelect(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function OriginCardContent({
  origin,
  onClose,
}: {
  origin: EnrichedOrigin;
  onClose: () => void;
}) {
  const product = origin.primaryProduct;

  return (
    <div className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-canopy-700">
              {origin.country}
            </span>
            {origin.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-terracotta-600 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                <Sparkles className="h-2.5 w-2.5" />
                Featured Story
              </span>
            )}
            {origin.isOutOfSeason && (
              <span
                data-testid="origin-card-out-of-season"
                className="rounded-full bg-espresso-900/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-espresso-800"
              >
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
          onClick={onClose}
          aria-label="Close origin card"
          data-testid="origin-card-close"
          className="inline-flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-espresso-700 transition hover:bg-crema-200 hover:text-espresso-950"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Distance to Tampa */}
      <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-crema-100 px-3 py-1.5 font-mono text-[11px] font-medium text-espresso-800">
        <Compass className="h-3.5 w-3.5 text-terracotta-600" />
        From {origin.region} to Tampa:{" "}
        <strong className="text-espresso-950">
          {origin.distanceToTampaMiles.toLocaleString()} miles
        </strong>
      </p>

      {/* Key Facts Grid */}
      <dl className="mt-3.5 grid grid-cols-2 gap-2.5 text-xs">
        {origin.altitudeFt && (
          <div className="rounded-xl border border-crema-200 bg-white px-3 py-2">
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
          <div className="rounded-xl border border-crema-200 bg-white px-3 py-2">
            <dt className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-espresso-600">
              <MapPin className="h-3 w-3 text-terracotta-600" />
              Process
            </dt>
            <dd className="mt-0.5 font-semibold text-espresso-950">
              {origin.process}
            </dd>
          </div>
        )}
        {origin.variety && origin.variety.length > 0 && (
          <div className="col-span-2 rounded-xl border border-crema-200 bg-white px-3 py-2">
            <dt className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-espresso-600">
              <Sprout className="h-3 w-3 text-canopy-700" />
              Variety
            </dt>
            <dd className="mt-0.5 font-semibold text-espresso-950">
              {origin.variety.join(", ")}
            </dd>
          </div>
        )}
      </dl>

      {/* Tasting Notes */}
      {origin.tastingNotes && origin.tastingNotes.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {origin.tastingNotes.map((note) => (
            <span
              key={note}
              className="rounded-full bg-crema-200/70 px-2.5 py-0.5 text-[11px] font-medium text-espresso-900"
            >
              {note}
            </span>
          ))}
        </div>
      )}

      {/* Roast level + Actions */}
      <div className="mt-4 flex flex-col gap-2 border-t border-crema-200 pt-4 sm:flex-row">
        {origin.story && (
          <Link
            href={`/origins/${origin.slug}`}
            data-testid={`origin-card-read-story-${origin.slug}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-espresso-950 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-crema-50 transition hover:bg-canopy-800"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Read the Story
          </Link>
        )}

        {!origin.isOutOfSeason && product ? (
          <Link
            href={`/shop/${product.slug}`}
            data-testid={`origin-card-shop-${origin.slug}`}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold uppercase tracking-wider transition ${
              origin.story
                ? "border border-espresso-900 bg-white text-espresso-950 hover:bg-espresso-950 hover:text-crema-50"
                : "bg-espresso-950 text-crema-50 hover:bg-canopy-800"
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Shop • {formatCurrency(product.priceCents)}
          </Link>
        ) : (
          <span className="inline-flex flex-1 items-center justify-center rounded-full border border-crema-300 bg-crema-100 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-espresso-700">
            Out of Season
          </span>
        )}
      </div>

      {!origin.story && (
        <div className="mt-2 text-center">
          <Link
            href={`/origins/${origin.slug}`}
            className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-terracotta-600 hover:text-espresso-950"
          >
            View Origin Profile
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      )}
    </div>
  );
}
