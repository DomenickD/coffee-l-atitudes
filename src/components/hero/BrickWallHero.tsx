"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Coffee,
  Compass,
  Package,
  Shirt,
  ShoppingBag,
} from "lucide-react";
import { DEFAULT_HOTSPOTS, HeroHotspot } from "@/lib/hotspots";

function HotspotIcon({ id }: { id: string }) {
  switch (id) {
    case "order-pickup":
      return <ShoppingBag className="h-4 w-4" />;
    case "cafe-menu":
      return <Coffee className="h-4 w-4" />;
    case "bagged-coffee":
      return <Package className="h-4 w-4" />;
    case "merch":
      return <Shirt className="h-4 w-4" />;
    case "learn-about-us":
    default:
      return <Compass className="h-4 w-4" />;
  }
}

const CYCLE_INTERVAL_MS = 2600;

export function BrickWallHero() {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isUserInteracting, setIsUserInteracting] = useState<boolean>(false);

  // Auto-cycle clockwise around the 5 pointing directions unless user hovers/focuses an option
  useEffect(() => {
    if (isUserInteracting) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % DEFAULT_HOTSPOTS.length);
    }, CYCLE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isUserInteracting]);

  const activeSpot = DEFAULT_HOTSPOTS[activeIndex] || DEFAULT_HOTSPOTS[0];

  const spotByClock = (clock: HeroHotspot["clockPosition"]) =>
    DEFAULT_HOTSPOTS.find((s) => s.clockPosition === clock)!;

  const topLeft = spotByClock("10oclock");
  const topRight = spotByClock("1oclock");
  const bottomLeft = spotByClock("8oclock");
  const bottomRight = spotByClock("4oclock");
  const bottomCenter = spotByClock("6oclock");

  function renderOptionButton(
    spot: HeroHotspot,
    align: "left" | "right" | "center" = "left"
  ) {
    const spotIdx = DEFAULT_HOTSPOTS.findIndex((s) => s.id === spot.id);
    const isActive = spot.id === activeSpot.id;

    return (
      <Link
        href={spot.href}
        data-testid={`hero-hotspot-${spot.id}`}
        data-active={isActive ? "true" : "false"}
        data-clock={spot.clockPosition}
        onMouseEnter={() => {
          setIsUserInteracting(true);
          setActiveIndex(spotIdx);
        }}
        onMouseLeave={() => setIsUserInteracting(false)}
        onFocus={() => {
          setIsUserInteracting(true);
          setActiveIndex(spotIdx);
        }}
        onBlur={() => setIsUserInteracting(false)}
        className={`group relative flex w-full items-center gap-2.5 rounded-2xl border px-3 py-2.5 backdrop-blur-md transition-all duration-300 md:gap-3 md:px-4 md:py-3.5 ${
          align === "right"
            ? "md:flex-row-reverse md:text-right text-left"
            : "text-left"
        } ${
          isActive
            ? "scale-[1.03] border-crema-200 bg-terracotta-600/95 text-white shadow-[0_0_32px_rgba(195,91,61,0.72)]"
            : "border-white/30 bg-espresso-950/80 text-crema-50 hover:border-crema-200/90 hover:bg-espresso-900/95"
        }`}
      >
        {isActive && (
          <span
            aria-hidden="true"
            className="hotspot-pulse-ring pointer-events-none absolute inset-0 rounded-2xl border-2 border-crema-200/80"
          />
        )}
        <span
          className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl transition md:h-9 md:w-9 ${
            isActive
              ? "bg-white text-espresso-950"
              : "bg-white/15 text-crema-200 group-hover:bg-white/25"
          }`}
        >
          <HotspotIcon id={spot.id} />
        </span>
        <span className="min-w-0 flex-1 leading-tight">
          <span
            className={`flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.12em] sm:text-xs md:text-sm ${
              align === "right" ? "md:justify-end" : ""
            }`}
          >
            {align === "right" && (
              <ArrowUpRight className="hidden h-3.5 w-3.5 flex-shrink-0 opacity-80 md:inline" />
            )}
            <span className="truncate md:hidden">{spot.shortLabel}</span>
            <span className="hidden truncate md:inline">{spot.label}</span>
            {align !== "right" && (
              <ArrowUpRight className="h-3.5 w-3.5 flex-shrink-0 opacity-80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            )}
          </span>
          <span
            className={`mt-1 hidden text-xs leading-snug md:block ${
              isActive ? "text-crema-50/95" : "text-crema-200/80"
            }`}
          >
            {spot.tagline}
          </span>
        </span>
      </Link>
    );
  }

  return (
    <section
      aria-label="Coffee Latitudes Interactive Brick Wall Hero"
      data-testid="brick-wall-hero"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#5f2a14] pt-20 text-crema-50"
    >
      {/* Crisp full-bleed brick wall background matching James's photo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "url('/images/brickbackground.png')",
          backgroundRepeat: "repeat",
          backgroundPosition: "center top",
          backgroundSize: "440px auto",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-espresso-950/55 via-espresso-950/15 to-espresso-950/65" />
      </div>

      {/* Compact Editorial Eyebrow above James */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-4 pt-4 pb-2 text-center sm:px-6 lg:pt-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-crema-200 sm:text-[11px]">
          23.5° N — 23.5° S • Tampa Roastery &amp; Specialty Café
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-white drop-shadow sm:text-4xl lg:text-5xl">
          Coffee Latitudes
        </h1>
      </div>

      {/* Single Responsive Clock Stage (Desktop 3-col clock + Mobile stacked clock) */}
      <div className="relative z-20 mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-4 pb-8 pt-2 sm:px-6">
        <div className="grid w-full max-w-md grid-cols-2 items-center gap-2.5 md:max-w-none md:grid-cols-12 md:grid-rows-[1fr_1fr_auto] md:gap-x-5 md:gap-y-4">
          {/* 10 o'clock — Top Left */}
          <div className="col-span-1 md:col-span-4 md:col-start-1 md:row-start-1 md:max-w-[290px] md:self-start md:justify-self-end md:pt-4">
            {renderOptionButton(topLeft, "left")}
          </div>

          {/* 1 o'clock — Top Right */}
          <div className="col-span-1 md:col-span-4 md:col-start-9 md:row-start-1 md:max-w-[290px] md:self-start md:justify-self-start md:pt-4">
            {renderOptionButton(topRight, "right")}
          </div>

          {/* Center Stage — Owner James Frank pointing in 5 clock directions */}
          <div className="col-span-2 flex justify-center py-1 md:col-span-4 md:col-start-5 md:row-span-2 md:row-start-1 md:py-0">
            <div
              data-testid="hero-owner-stage"
              data-active-clock={activeSpot.clockPosition}
              className="relative aspect-[1122/1402] w-[min(70vw,280px)] overflow-hidden rounded-3xl border border-crema-200/35 bg-[#7a3719] shadow-[0_24px_70px_rgba(18,13,10,0.65)] md:h-[min(62vh,540px)] md:w-auto"
            >
              {DEFAULT_HOTSPOTS.map((spot) => {
                const visible = spot.id === activeSpot.id;
                return (
                  <img
                    key={spot.id}
                    src={spot.imageSrc}
                    alt={spot.imageAlt}
                    loading="eager"
                    decoding="async"
                    data-testid={`hero-photo-${spot.clockPosition}`}
                    data-visible={visible ? "true" : "false"}
                    aria-hidden={!visible}
                    className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-200 ${
                      visible ? "opacity-100" : "opacity-0"
                    }`}
                  />
                );
              })}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-espresso-950/60 to-transparent" />
            </div>
          </div>

          {/* 8 o'clock — Bottom Left */}
          <div className="col-span-1 md:col-span-4 md:col-start-1 md:row-start-2 md:max-w-[290px] md:self-end md:justify-self-end md:pb-4">
            {renderOptionButton(bottomLeft, "left")}
          </div>

          {/* 4 o'clock — Bottom Right */}
          <div className="col-span-1 md:col-span-4 md:col-start-9 md:row-start-2 md:max-w-[290px] md:self-end md:justify-self-start md:pb-4">
            {renderOptionButton(bottomRight, "right")}
          </div>

          {/* 6 o'clock — Bottom Center */}
          <div className="col-span-2 md:col-span-6 md:col-start-4 md:row-start-3 md:max-w-sm md:justify-self-center">
            {renderOptionButton(bottomCenter, "center")}
          </div>
        </div>
      </div>
    </section>
  );
}
