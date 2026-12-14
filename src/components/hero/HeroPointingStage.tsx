"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass, Package, ShoppingBag } from "lucide-react";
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

export function HeroPointingStage({ embedded = false }: { embedded?: boolean }) {
  const headlineBreak = HERO_CONFIG.beBoldHeadline.lastIndexOf(",") + 1;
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


  function renderCta(cta: HeroCtaItem) {
    return (
      <Link href={cta.href} target={embedded ? "_blank" : undefined} rel="noopener noreferrer" data-testid={`hero-cta-${cta.id}`}
        data-active={activeCtaId === cta.id}
        onMouseEnter={() => setActiveCtaId(cta.id)}
        onMouseLeave={() => setActiveCtaId(null)}
        onFocus={() => setActiveCtaId(cta.id)}
        onBlur={() => setActiveCtaId(null)}
        className={`cafe-sign sign-${cta.position}`}>
        <CtaIcon id={cta.id} />
        <span>{cta.label}</span>
        <ArrowRight aria-hidden size={17}/>
      </Link>
    );
  }

  return (
    <section aria-label="Coffee Latitudes Welcome Hero" data-testid="hero-pointing-stage"
      className={`welcome relative isolate overflow-hidden bg-espresso-950 text-crema-50 ${embedded ? "" : "pt-20"}`}>
      <div className="relative mx-auto max-w-7xl px-4 pb-9 pt-8 text-center sm:pt-12">
        <p className="latitude-line font-mono text-[10px] uppercase tracking-[.2em] text-crema-200 sm:text-xs">
          {HERO_CONFIG.eyebrow}
        </p>
        <h1 className="mt-3 text-balance font-serif text-[clamp(2rem,4.6vw,4rem)] font-semibold leading-[1.08] tracking-tight text-white drop-shadow-lg">
          {HERO_CONFIG.keepBeBoldHeadline ? <>
            {HERO_CONFIG.beBoldHeadline.slice(0, headlineBreak)} <em className="inline-block font-normal text-[#ffda9b]">{HERO_CONFIG.beBoldHeadline.slice(headlineBreak).trim()}</em>
          </> : "Coffee Latitudes"}
        </h1>

        <div className="pointing-stage">
          <div data-testid="hero-owner-stage" data-placeholder={HERO_CONFIG.isPlaceholderImage}
            className="owner-photo relative">
            {previewFrames.map(frame => (
              <Image key={frame.id} fill sizes="(max-width: 767px) 260px, 370px"
                priority={frame.id === "default"} loading="eager" src={frame.src}
                alt={HERO_CONFIG.isPlaceholderImage ? "James pointing to the café and shop links" : HERO_CONFIG.imageAlt}
                data-visible={frame.id === visibleFrameId} aria-hidden={frame.id !== visibleFrameId}
                className="object-cover opacity-0 transition-opacity duration-200 data-[visible=true]:opacity-100"/>
            ))}
          </div>
          {renderCta(left)}
          {renderCta(right)}
          {renderCta(bottomCenter)}
        </div>
      </div>
    </section>
  );
}
