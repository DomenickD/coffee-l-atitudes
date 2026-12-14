import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ChevronRight,
  Compass,
  Info,
  MapPin,
  Mountain,
  ShieldCheck,
  Sprout,
} from "lucide-react";
import { getOriginBySlug, getVerifiedOrigins } from "@/lib/origins";
import { MiniOriginMap } from "@/components/origins/MiniOriginMap";
import { OriginBuyBox } from "@/components/origins/OriginBuyBox";

export const dynamic = "force-dynamic";

interface OriginStoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: OriginStoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const origin = await getOriginBySlug(slug);
  if (!origin) {
    return { title: "Origin Not Found | Coffee Latitudes" };
  }

  return {
    title: `${origin.country} — ${origin.region} | Coffee Belt Origins | Coffee Latitudes`,
    description:
      origin.storyHeadline ||
      `Explore ${origin.region}, ${origin.country} coffee roasted in small batches in Tampa, FL.`,
  };
}

export default async function OriginStoryPage({
  params,
}: OriginStoryPageProps) {
  const { slug } = await params;
  const origin = await getOriginBySlug(slug);
  if (!origin) {
    notFound();
  }

  const allOrigins = await getVerifiedOrigins();
  const otherOrigins = allOrigins
    .filter((o) => o.slug !== origin.slug)
    .slice(0, 3);

  const storyParagraphs = origin.story
    ? origin.story
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="pt-20">
      {/* Story Hero */}
      <section className="relative overflow-hidden roastery-wall bg-espresso-950 py-16 text-crema-50">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-crema-300"
          >
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 opacity-60" />
            <Link href="/origins" className="hover:text-white">
              Origins Map
            </Link>
            <ChevronRight className="h-3.5 w-3.5 opacity-60" />
            <span className="text-white">
              {origin.country} — {origin.region}
            </span>
          </nav>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.28em] text-crema-300">
                <Compass className="h-4 w-4 text-terracotta-400" />
                {origin.country} • {origin.region}
              </p>
              <h1 className="mt-3 font-serif text-[clamp(1.85rem,4.5vw,3rem)] font-semibold leading-tight tracking-tight text-white">
                {origin.storyHeadline || `${origin.region}, ${origin.country}`}
              </h1>
              {origin.producer && (
                <p className="mt-3 text-base font-medium text-crema-200">
                  Producer: {origin.producer}
                </p>
              )}
              <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 font-mono text-xs text-crema-100">
                From {origin.region} to Tampa:{" "}
                <strong>{origin.distanceToTampaMiles.toLocaleString()} miles</strong>
              </p>
            </div>

            {origin.heroImage && (
              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-3xl border border-white/15 bg-espresso-900 shadow-2xl">
                  <img
                    src={origin.heroImage}
                    alt={`${origin.region}, ${origin.country}`}
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content + Buy Box */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        {/* By the Numbers Fact Strip */}
        <div
          data-testid="origin-fact-strip"
          className="mb-12 grid gap-4 rounded-3xl border border-crema-200 bg-crema-100/70 p-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div>
            <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-espresso-600">
              <MapPin className="h-3.5 w-3.5 text-terracotta-600" />
              Region
            </p>
            <p className="mt-1 font-serif text-lg font-semibold text-espresso-950">
              {origin.region}, {origin.country}
            </p>
          </div>

          {origin.altitudeFt && (
            <div>
              <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-espresso-600">
                <Mountain className="h-3.5 w-3.5 text-canopy-700" />
                Altitude
              </p>
              <p className="mt-1 font-serif text-lg font-semibold text-espresso-950">
                {origin.altitudeFt.toLocaleString()} ft
              </p>
            </div>
          )}

          {origin.process && (
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-espresso-600">
                Process
              </p>
              <p className="mt-1 font-serif text-lg font-semibold text-espresso-950">
                {origin.process}
                {origin.fermentation ? ` (${origin.fermentation})` : ""}
              </p>
            </div>
          )}

          {origin.variety && origin.variety.length > 0 && (
            <div>
              <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-espresso-600">
                <Sprout className="h-3.5 w-3.5 text-canopy-700" />
                Variety
              </p>
              <p className="mt-1 font-serif text-lg font-semibold text-espresso-950">
                {origin.variety.join(", ")}
              </p>
            </div>
          )}
        </div>

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left Column: Story + Mini-Map */}
          <div className="space-y-8 lg:col-span-7">
            <MiniOriginMap origin={origin} />

            {storyParagraphs.length > 0 ? (
              <div
                data-testid="origin-story-body"
                className="space-y-5 text-base leading-relaxed text-espresso-900"
              >
                {storyParagraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-crema-200 bg-white p-6 text-sm leading-relaxed text-espresso-800">
                <p>
                  This single-origin lot comes from{" "}
                  <strong>
                    {origin.region}, {origin.country}
                  </strong>
                  {origin.producer ? ` (${origin.producer})` : ""}. Full origin
                  story notes are being verified with our roaster and will be
                  published here soon.
                </p>
              </div>
            )}

            {/* Honest TBD Callout when farm-specific facts await client confirmation */}
            {origin.storyPendingNote && (
              <div
                data-testid="origin-tbd-callout"
                className="rounded-2xl border border-crema-400/60 bg-crema-100 p-5 text-xs leading-relaxed text-espresso-900"
              >
                <p className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-terracotta-600">
                  <Info className="h-4 w-4" />
                  Lot Details Pending Client Confirmation
                </p>
                <p className="mt-1.5 text-espresso-800">
                  {origin.storyPendingNote}
                </p>
              </div>
            )}

            {/* Tasting Notes & Certifications */}
            {((origin.tastingNotes && origin.tastingNotes.length > 0) ||
              (origin.certifications && origin.certifications.length > 0)) && (
              <div className="space-y-4 border-t border-crema-200 pt-6">
                {origin.tastingNotes && origin.tastingNotes.length > 0 && (
                  <div>
                    <h2 className="font-mono text-xs uppercase tracking-[0.22em] text-espresso-700">
                      Tasting Notes
                    </h2>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {origin.tastingNotes.map((note) => (
                        <span
                          key={note}
                          className="rounded-full border border-crema-200 bg-crema-100 px-3.5 py-1 text-xs font-semibold text-espresso-900"
                        >
                          {note}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {origin.certifications && origin.certifications.length > 0 && (
                  <div>
                    <h2 className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.22em] text-canopy-800">
                      <ShieldCheck className="h-4 w-4" />
                      Certifications
                    </h2>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {origin.certifications.map((cert) => (
                        <span
                          key={cert}
                          className="rounded-full border border-canopy-600/30 bg-canopy-800/10 px-3 py-1 text-xs font-semibold text-canopy-900"
                        >
                          {cert}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Buy Box + Additional Matching Products */}
          <div className="lg:col-span-5">
            <div className="space-y-5 lg:sticky lg:top-28">
              <OriginBuyBox
                product={origin.primaryProduct}
                isOutOfSeason={origin.isOutOfSeason}
                originName={`${origin.region}, ${origin.country}`}
              />

              {origin.products.length > 1 && (
                <div className="rounded-2xl border border-crema-200 bg-crema-100/70 p-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-canopy-700">
                    Also Roasted from {origin.region}
                  </p>
                  <ul className="mt-3 space-y-2">
                    {origin.products
                      .filter((p) => p.id !== origin.primaryProduct?.id)
                      .map((p) => (
                        <li key={p.id}>
                          <Link
                            href={`/shop/${p.slug}`}
                            className="flex min-h-[44px] items-center justify-between gap-3 rounded-xl border border-crema-200 bg-white px-4 py-2.5 text-sm font-semibold text-espresso-950 transition hover:border-espresso-900"
                          >
                            <span className="truncate">{p.name}</span>
                            <span className="whitespace-nowrap font-mono text-xs text-terracotta-600">
                              View →
                            </span>
                          </Link>
                        </li>
                      ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* More Origins */}
        {otherOrigins.length > 0 && (
          <div className="mt-20 border-t border-crema-200 pt-12">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.24em] text-canopy-700">
                  Keep Exploring the Coffee Belt
                </p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-espresso-950">
                  More Coffee Latitudes Origins
                </h2>
              </div>
              <Link
                href="/origins"
                className="text-xs font-semibold uppercase tracking-widest text-terracotta-600 hover:text-espresso-950"
              >
                Full Origins Map →
              </Link>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-3">
              {otherOrigins.map((o) => (
                <Link
                  key={o.slug}
                  href={`/origins/${o.slug}`}
                  className="rounded-2xl border border-crema-200 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-canopy-700">
                    {o.country}
                  </p>
                  <h3 className="mt-1 font-serif text-lg font-semibold text-espresso-950">
                    {o.region}
                  </h3>
                  {o.storyHeadline && (
                    <p className="mt-1.5 text-xs italic text-terracotta-600">
                      “{o.storyHeadline}”
                    </p>
                  )}
                  <p className="mt-3 font-mono text-[11px] text-espresso-600">
                    {o.distanceToTampaMiles.toLocaleString()} miles to Tampa
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
