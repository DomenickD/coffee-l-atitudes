"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Compass,
  Package,
  ShoppingBag,
} from "lucide-react";
import { HERO_CONFIG, HeroCtaItem } from "@/config/siteConfig";

function CtaIcon({ id }: { id: HeroCtaItem["id"] }) {
  switch (id) {
    case "shop-all-coffee":
      return <Package className="h-4 w-4" />;
    case "order-local-pickup":
      return <ShoppingBag className="h-4 w-4" />;
    case "about-us":
    default:
      return <Compass className="h-4 w-4" />;
  }
}

/**
 * Responsive compositional hero stage built for the upcoming photo of Olga & James
 * pointing to three targets:
 *   - Left CTA:          "Shop All Coffee" (/shop)
 *   - Right CTA:         "Order Local Pick-Up" (/menu#pickup)
 *   - Bottom Center CTA: "About Us" (/about)
 *
 * Compact height keeps the focal image, directional CTAs, and fold transition
 * comfortably visible on both desktop (1440x900) and mobile (390x844 / 375x812).
 * On mobile, collapses gracefully into a framed photo over a cleanly stacked
 * button group so CTAs never overlap faces or clip off-screen.
 */
export function HeroPointingStage() {
  const { left, right, bottomCenter } = HERO_CONFIG.ctas;
  const [activeCtaId, setActiveCtaId] = useState<HeroCtaItem["id"] | null>(null);

  const previewFrames: Array<{ id: string; src: string }> =
    HERO_CONFIG.useDirectionalPreviewFrames
      ? [
          { id: "default", src: HERO_CONFIG.imageSrc },
          ...(left.previewImageSrc
            ? [{ id: left.id, src: left.previewImageSrc }]
            : []),
          ...(right.previewImageSrc
            ? [{ id: right.id, src: right.previewImageSrc }]
            : []),
          ...(bottomCenter.previewImageSrc &&
          bottomCenter.previewImageSrc !== HERO_CONFIG.imageSrc
            ? [{ id: bottomCenter.id, src: bottomCenter.previewImageSrc }]
            : []),
        ]
      : [{ id: "default", src: HERO_CONFIG.imageSrc }];

  const visibleFrameId =
    HERO_CONFIG.useDirectionalPreviewFrames &&
    activeCtaId &&
    previewFrames.some((f) => f.id === activeCtaId)
      ? activeCtaId
      : "default";

  function renderCtaCard(
    cta: HeroCtaItem,
    direction: "left" | "right" | "bottom"
  ) {
    const isActive = activeCtaId === cta.id;

    return (
      <Link
        href={cta.href}
        data-testid={`hero-cta-${cta.id}`}
        data-active={isActive ? "true" : "false"}
        onMouseEnter={() => setActiveCtaId(cta.id)}
        onMouseLeave={() => setActiveCtaId(null)}
        onFocus={() => setActiveCtaId(cta.id)}
        onBlur={() => setActiveCtaId(null)}
        className={`group relative flex min-h-[52px] w-full items-center gap-3 rounded-2xl border px-4 py-3 backdrop-blur-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-crema-200 focus:ring-offset-2 focus:ring-offset-espresso-950 ${
          direction === "right"
            ? "md:flex-row-reverse md:text-right text-left"
            : direction === "bottom"
              ? "justify-center text-left sm:text-center"
              : "text-left"
        } ${
          isActive
            ? "border-crema-200 bg-terracotta-600/95 text-white shadow-[0_0_28px_rgba(195,91,61,0.58)] md:scale-[1.02]"
            : "border-white/30 bg-espresso-950/85 text-crema-50 shadow-lg hover:border-crema-200/90 hover:bg-espresso-900/95"
        }`}
      >
        <span
          className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl transition ${
            isActive
              ? "bg-white text-espresso-950"
              : "bg-white/15 text-crema-200 group-hover:bg-white/25"
          }`}
        >
          <CtaIcon id={cta.id} />
        </span>

        <span className="min-w-0 flex-1 leading-tight">
          <span
            className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] sm:text-sm ${
              direction === "right"
                ? "md:justify-end"
                : direction === "bottom"
                  ? "sm:justify-center"
                  : ""
            }`}
          >
            {direction === "left" && (
              <ArrowLeft className="hidden h-3.5 w-3.5 flex-shrink-0 text-crema-300 transition-transform group-hover:-translate-x-0.5 md:inline" />
            )}
            <span className="truncate">{cta.label}</span>
            {direction === "right" && (
              <ArrowRight className="h-3.5 w-3.5 flex-shrink-0 text-crema-300 transition-transform group-hover:translate-x-0.5" />
            )}
            {direction === "left" && (
              <ArrowRight className="h-3.5 w-3.5 flex-shrink-0 text-crema-300 md:hidden" />
            )}
            {direction === "bottom" && (
              <ArrowDown className="h-3.5 w-3.5 flex-shrink-0 text-crema-300 transition-transform group-hover:translate-y-0.5" />
            )}
          </span>
          <span
            className={`mt-1 block text-xs leading-snug ${
              isActive ? "text-crema-50/95" : "text-crema-200/80"
            }`}
          >
            {cta.tagline}
          </span>
        </span>
      </Link>
    );
  }

  return (
    <section
      aria-label="Coffee Latitudes Welcome Hero"
      data-testid="hero-pointing-stage"
      className="relative w-full overflow-hidden bg-[#5f2a14] pt-20 text-crema-50"
    >
      {/* Warm exposed-brick roastery backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "url('/images/brickbackground.png')",
          backgroundRepeat: "repeat",
          backgroundPosition: "center top",
          backgroundSize: "420px auto",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-espresso-950/65 via-espresso-950/25 to-espresso-950/75" />
      </div>

      <div className="relative z-20 mx-auto max-w-6xl px-4 pb-8 pt-5 sm:px-6 sm:pb-10 sm:pt-7 lg:px-8 lg:pb-11">
        {/* Compact Editorial Header */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-crema-200 sm:text-xs sm:tracking-[0.28em]">
            {HERO_CONFIG.eyebrow}
          </p>
          <h1 className="mt-1.5 font-serif text-[clamp(1.75rem,4.5vw,3rem)] font-semibold leading-[1.12] tracking-tight text-white drop-shadow">
            {HERO_CONFIG.keepBeBoldHeadline
              ? HERO_CONFIG.beBoldHeadline
              : "Coffee Latitudes"}
          </h1>
          {HERO_CONFIG.keepBeBoldHeadline && (
            <p className="mt-1.5 text-xs font-medium tracking-wide text-crema-200/90 sm:text-sm">
              Small-batch single-origin roastery &amp; neighborhood café in Tampa,
              Florida.
            </p>
          )}
        </div>

        {/* Compositional Pointing Stage:
            Desktop (md+): Left CTA — Center Photo — Right CTA, with Bottom Center CTA directly underneath
            Mobile (<md):  Framed Photo cleanly above a stacked 3-CTA button group */}
        <div className="mt-5 grid grid-cols-1 items-center gap-3 md:mt-6 md:grid-cols-12 md:gap-x-5 md:gap-y-4">
          {/* Center Focal Photo (First visually on mobile, center column on desktop) */}
          <div className="order-1 flex justify-center md:order-2 md:col-span-4 md:col-start-5">
            <div
              data-testid="hero-owner-stage"
              data-placeholder={HERO_CONFIG.isPlaceholderImage ? "true" : "false"}
              className="relative aspect-[4/4.3] w-[min(64vw,228px)] overflow-hidden rounded-3xl border border-crema-200/40 bg-[#7a3719] shadow-[0_18px_50px_rgba(18,13,10,0.62)] sm:w-[250px] md:h-[min(42vh,340px)] md:w-auto md:aspect-[4/4.4]"
            >
              {previewFrames.map((frame) => {
                const isVisible = frame.id === visibleFrameId;
                return (
                  <img
                    key={frame.id}
                    src={frame.src}
                    alt={HERO_CONFIG.imageAlt}
                    loading="eager"
                    decoding="async"
                    data-visible={isVisible ? "true" : "false"}
                    aria-hidden={!isVisible}
                    className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-200 ${
                      isVisible ? "opacity-100" : "opacity-0"
                    }`}
                  />
                );
              })}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-espresso-950/60 to-transparent" />
            </div>
          </div>

          {/* Left CTA — Shop All Coffee */}
          <div className="order-2 flex items-center justify-end gap-2 md:order-1 md:col-span-4 md:col-start-1">
            {renderCtaCard(left, "left")}
            <span
              aria-hidden="true"
              className="hidden h-px w-5 flex-shrink-0 bg-crema-200/50 lg:block"
            />
          </div>

          {/* Right CTA — Order Local Pick-Up */}
          <div className="order-3 flex items-center justify-start gap-2 md:order-3 md:col-span-4 md:col-start-9">
            <span
              aria-hidden="true"
              className="hidden h-px w-5 flex-shrink-0 bg-crema-200/50 lg:block"
            />
            {renderCtaCard(right, "right")}
          </div>

          {/* Bottom Center CTA — About Us */}
          <div className="order-4 flex flex-col items-center md:col-span-6 md:col-start-4">
            <span
              aria-hidden="true"
              className="mb-1.5 hidden h-4 w-px bg-crema-200/50 md:block"
            />
            <div className="w-full md:max-w-xs">
              {renderCtaCard(bottomCenter, "bottom")}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
