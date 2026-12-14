import React from "react";
import Link from "next/link";
import {
  Clock,
  Compass,
  ExternalLink,
  Flame,
  Globe2,
  HeartHandshake,
  MapPin,
  Phone,
} from "lucide-react";
import { getFarmLots } from "@/lib/farm-lots";
import { CLIENT_CONTENT_SCAFFOLDS } from "@/config/siteConfig";
import { LotTrackerCard } from "@/components/traceability/LotTrackerCard";
import {
  STORE_GOOGLE_MAPS_URL,
  STORE_PHONE,
  STORE_PHONE_HREF,
} from "@/lib/square/client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "About Us — From Our Family to Yours | Coffee Latitudes",
  description:
    "Over 30 years of specialty coffee roasting craftsmanship by founder James Frank in Tampa, FL. Explore our cupping philosophy and farm-to-cup traceability lots.",
};

export default async function AboutPage() {
  const farmLots = await getFarmLots();

  return (
    <div className="pt-20">
      {/* Editorial Story Header */}
      <section className="roastery-wall bg-espresso-950 py-14 text-crema-50 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.26em] text-crema-300 sm:tracking-[0.32em]">
            From Our Family to Yours • Tampa, Florida
          </p>
          <h1 className="mt-3 font-serif text-[clamp(1.85rem,4.5vw,3rem)] font-semibold leading-tight tracking-tight text-white">
            30+ Years of Coffee Craftsmanship Across the Bean Belt
          </h1>
          <p className="mt-5 text-base leading-relaxed text-crema-200/90 sm:mt-6 sm:text-lg">
            Coffee Latitudes is the culmination of founder James Frank&apos;s
            three decades in the coffee industry—built alongside his wife Olga
            as a welcoming Tampa neighborhood café and specialty micro-roastery.
            Every single origin is cupped and profiled to highlight its natural
            character before a single bag ever hits the shelf.
          </p>
        </div>
      </section>

      {/* Meet James & Olga — Founders Intro Scaffold */}
      <section className="border-b border-crema-200 bg-crema-100/60 py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <div className="mx-auto max-w-sm overflow-hidden rounded-3xl border border-crema-300 bg-espresso-900 shadow-lg lg:max-w-none">
              <img
                src={CLIENT_CONTENT_SCAFFOLDS.aboutUs.foundersImageSrc}
                alt={CLIENT_CONTENT_SCAFFOLDS.aboutUs.foundersImageAlt}
                className="aspect-[4/3] w-full object-cover object-top"
              />
            </div>
          </div>
          <div className="space-y-4 lg:col-span-7">
            <p className="font-mono text-xs uppercase tracking-[0.26em] text-terracotta-600">
              {CLIENT_CONTENT_SCAFFOLDS.aboutUs.foundersSubheadline}
            </p>
            <h2 className="font-serif text-[clamp(1.65rem,3.5vw,2.35rem)] font-semibold leading-tight text-espresso-950">
              {CLIENT_CONTENT_SCAFFOLDS.aboutUs.foundersHeadline}
            </h2>
            <p className="text-sm leading-relaxed text-espresso-800 sm:text-base">
              {CLIENT_CONTENT_SCAFFOLDS.aboutUs.foundersBio}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/shop"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-espresso-950 px-6 py-2.5 text-xs font-semibold uppercase tracking-widest text-crema-50 transition hover:bg-canopy-800"
              >
                Shop All Coffee
              </Link>
              <Link
                href="/origins"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-espresso-900 px-6 py-2.5 text-xs font-semibold uppercase tracking-widest text-espresso-950 transition hover:bg-espresso-950 hover:text-crema-50"
              >
                Explore Our Origins
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quality Craftsmanship & Visit Tampa Café */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-5">
          <div className="space-y-5 lg:col-span-3">
            <p className="font-mono text-xs uppercase tracking-[0.28em] text-terracotta-600">
              Quality Craftsmanship
            </p>
            <h2 className="font-serif text-3xl font-semibold text-espresso-950">
              Making Artisanal Coffee Approachable &amp; Unforgettable
            </h2>
            <p className="text-base leading-relaxed text-espresso-800">
              James started out delivering bags of fresh-roasted coffee to local
              businesses, always happiest when talking shop about the subtle
              dark-chocolate undertones tucked deep inside a cup of Sumatra or a
              bright Central American micro-lot.
            </p>
            <p className="text-base leading-relaxed text-espresso-800">
              Altitude, volcanic soil, harvest processing, roast temperature,
              grind size, and even your brewing water all leave a fingerprint in
              the cup. Our mission is to guide you through the Bean Belt—giving
              you the transparency and confidence to discover the exact roast
              and origin you love most.
            </p>
          </div>

          <div className="rounded-3xl border border-crema-200 bg-crema-100/80 p-8 lg:col-span-2">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-canopy-700">
              Visit Our Tampa Roastery &amp; Café
            </p>
            <h3 className="mt-2 font-serif text-2xl font-semibold text-espresso-950">
              New Tampa / County Line Rd
            </h3>
            <ul className="mt-5 space-y-4 text-sm text-espresso-800">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-terracotta-600" />
                <a
                  href={STORE_GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group transition hover:text-espresso-950"
                >
                  <span className="font-medium underline decoration-terracotta-500/50 underline-offset-2 group-hover:decoration-terracotta-600">
                    6431 E. County Line Rd., Unit #110
                    <br />
                    Tampa, FL 33647
                  </span>
                  <ExternalLink className="ml-1 inline h-3.5 w-3.5 text-terracotta-600" />
                  <br />
                  <span className="text-xs text-espresso-600">
                    West of Bruce B. Downs Blvd. • Open in Google Maps
                  </span>
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 flex-shrink-0 text-canopy-700" />
                <span>
                  Mon – Fri: 7:00 AM – 6:00 PM
                  <br />
                  Saturday: 8:00 AM – 5:00 PM
                  <br />
                  Sunday: 9:00 AM – 5:00 PM
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 flex-shrink-0 text-canopy-700" />
                <a
                  href={STORE_PHONE_HREF}
                  className="font-semibold text-espresso-950 hover:text-terracotta-600"
                >
                  {STORE_PHONE}
                </a>
              </li>
            </ul>
            <div className="mt-6">
              <Link
                href="/menu#pickup"
                className="inline-flex w-full items-center justify-center rounded-full bg-espresso-950 px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-crema-50 transition hover:bg-canopy-800"
              >
                Order Local Pick-Up
              </Link>
            </div>
          </div>
        </div>

        {/* 3 Pillars */}
        <div className="mt-16 grid gap-10 lg:grid-cols-3">
          <div className="rounded-2xl border border-crema-200 bg-white p-8 shadow-sm">
            <div className="inline-flex rounded-xl bg-canopy-800 p-3 text-crema-100">
              <HeartHandshake className="h-6 w-6" />
            </div>
            <h2 className="mt-5 font-serif text-2xl font-semibold text-espresso-950">
              Direct Origin Partnerships
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-espresso-800">
              We celebrate the families and cooperatives behind every harvest—
              from Nicaragua and Costa Rica to Ethiopia, Papua New Guinea, and
              North Kona estates.
            </p>
          </div>

          <div className="rounded-2xl border border-crema-200 bg-white p-8 shadow-sm">
            <div className="inline-flex rounded-xl bg-terracotta-600 p-3 text-crema-50">
              <Flame className="h-6 w-6" />
            </div>
            <h2 className="mt-5 font-serif text-2xl font-semibold text-espresso-950">
              Cupped &amp; Profiled In-House
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-espresso-800">
              Every lot is test-roasted and cupped to find the exact time and
              temperature curve that unlocks its natural sweetness—whether
              light, medium, or dark.
            </p>
          </div>

          <div className="rounded-2xl border border-crema-200 bg-white p-8 shadow-sm">
            <div className="inline-flex rounded-xl bg-espresso-900 p-3 text-crema-200">
              <Globe2 className="h-6 w-6" />
            </div>
            <h2 className="mt-5 font-serif text-2xl font-semibold text-espresso-950">
              Open Lot Ledger
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-espresso-800">
              Every traceable micro-lot carries its harvest window, varietal
              lineage, elevation, washing method, and cupping score right on the
              page.
            </p>
          </div>
        </div>

        {/* Traceability Lots */}
        <div className="mt-20">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.28em] text-canopy-700">
            <Compass className="h-4 w-4" />
            Verified Harvest Ledger
          </div>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-espresso-950">
            Active Traceability Lots
          </h2>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {farmLots.map((lot) => (
              <LotTrackerCard key={lot.id} lot={lot} />
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-20 rounded-3xl bg-canopy-900 px-8 py-12 text-center text-crema-50 sm:px-14">
          <h2 className="font-serif text-3xl font-semibold text-white">
            Taste the Coffee Belt Fresh from Our Tampa Roaster
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-crema-200/85">
            Stop by County Line Rd. for a Cuban coffee and NY crumb cake, or
            order custom-ground bags delivered straight to your door.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <Link
              href="/menu#pickup"
              className="rounded-full bg-crema-50 px-6 py-3 text-xs font-semibold uppercase tracking-widest text-espresso-950 transition hover:bg-crema-200"
            >
              Order Local Pick-Up
            </Link>
            <Link
              href="/shop"
              className="rounded-full border border-crema-300/60 px-6 py-3 text-xs font-semibold uppercase tracking-widest text-crema-50 transition hover:bg-white/10"
            >
              Shop Bagged Coffee
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
