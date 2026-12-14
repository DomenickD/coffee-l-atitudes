import React from "react";
import Link from "next/link";
import { Calendar, Clock, ExternalLink, MapPin, Sparkles } from "lucide-react";
import { HOME_CONFIG } from "@/config/siteConfig";
import {
  STORE_ADDRESS,
  STORE_GOOGLE_MAPS_URL,
  STORE_PHONE,
  STORE_PHONE_HREF,
} from "@/lib/square/client";

export const metadata = {
  title: "For Tampa Locals — Events & Cuppings | Coffee Latitudes",
  description:
    "Upcoming coffee cuppings, live acoustic mornings, and Tampa community gatherings hosted at Coffee Latitudes on County Line Rd.",
};

interface TampaEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  place: string;
  badge: string;
  description: string;
  imageUrl: string;
}

const TAMPA_EVENTS: TampaEvent[] = [
  {
    id: "evt-saturday-cupping",
    title: "Bean Belt Single-Origin Cupping with James",
    date: "First Saturday of Every Month",
    time: "10:00 AM – 11:30 AM",
    place: STORE_ADDRESS,
    badge: "Free Community Cupping",
    description:
      "Taste three seasonal micro-lots side by side—Ethiopia Sidamo-Guji, Nicaragua Jinotega Honey, and Estate Kona—and learn how roast curves shape flavor.",
    imageUrl: "/images/origin-nicaragua.svg",
  },
  {
    id: "evt-pourover-workshop",
    title: "Home Pour-Over & Grind Calibration Workshop",
    date: "Third Saturday of Every Month",
    time: "9:30 AM – 11:00 AM",
    place: STORE_ADDRESS,
    badge: "Hands-On Workshop",
    description:
      "Bring your questions about V60, Chemex, and French Press brewing. We dial in grind sizes, water ratios, and bloom times together at the Tampa bar.",
    imageUrl: "/images/cafe-pourover.svg",
  },
  {
    id: "evt-new-tampa-market",
    title: "New Tampa & Wesley Chapel Morning Meet-Up",
    date: "Every Sunday Morning",
    time: "9:00 AM – 12:00 PM",
    place: STORE_ADDRESS,
    badge: "Neighborhood Gathering",
    description:
      "Stop in for fresh Tampa Cuban coffee, warm house-made NY crumb cake, and relaxed patio conversation with neighbors, local makers, and families.",
    imageUrl: "/images/cafe-cuban.svg",
  },
];

export default function EventsPage() {
  return (
    <div className="pt-20">
      <section className="roastery-wall bg-espresso-950 py-16 text-crema-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-crema-300">
            For Tampa Locals • County Line Rd. Roastery
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Tampa Café Events &amp; Cuppings
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-crema-200/85">
            Gather at our New Tampa neighborhood café for monthly single-origin
            cuppings, home-brewing sessions, and community mornings.
          </p>

          <div className="mt-7 flex flex-wrap gap-3 text-xs text-crema-200">
            <a
              href={STORE_GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 transition hover:border-crema-300 hover:text-white"
            >
              <MapPin className="h-4 w-4 text-crema-300" />
              <span className="underline decoration-crema-400/50 underline-offset-2">
                {STORE_ADDRESS}
              </span>
              <ExternalLink className="h-3 w-3 opacity-80" />
            </a>
            <a
              href={STORE_PHONE_HREF}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 transition hover:border-crema-300 hover:text-white"
            >
              Call {STORE_PHONE}
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          {TAMPA_EVENTS.map((evt) => (
            <article
              key={evt.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-crema-200 bg-white shadow-sm"
            >
              <div className="relative h-48 bg-espresso-900">
                <img
                  src={evt.imageUrl}
                  alt={evt.title}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-espresso-950/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-crema-200 backdrop-blur-sm">
                  <Sparkles className="h-3 w-3 text-crema-300" />
                  {evt.badge}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <h2 className="font-serif text-xl font-semibold text-espresso-950">
                  {evt.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-espresso-800">
                  {evt.description}
                </p>

                <dl className="mt-auto space-y-2 border-t border-crema-200 pt-4 text-xs text-espresso-700">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 flex-shrink-0 text-terracotta-600" />
                    <dd className="font-semibold text-espresso-900">
                      {evt.date}
                    </dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 flex-shrink-0 text-canopy-700" />
                    <dd>{evt.time}</dd>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-terracotta-600" />
                    <dd>
                      <a
                        href={STORE_GOOGLE_MAPS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline decoration-crema-400 underline-offset-2 hover:text-espresso-950"
                      >
                        {evt.place}
                      </a>
                    </dd>
                  </div>
                </dl>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-14 rounded-3xl bg-crema-100/80 p-8 text-center border border-crema-200">
          <h2 className="font-serif text-2xl font-semibold text-espresso-950">
            Want to host a local coffee pop-up or order coffee for your group?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-espresso-800">
            We partner with Tampa churches, offices, schools, and local events.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={HOME_CONFIG.showWholesaleHomeSection ? "/#wholesale" : "/#contact"}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-espresso-950 px-6 py-2.5 text-xs font-semibold uppercase tracking-widest text-crema-50 transition hover:bg-canopy-800"
            >
              {HOME_CONFIG.showWholesaleHomeSection
                ? "Wholesale & Event Inquiry"
                : "Contact Us for Events"}
            </Link>
            <Link
              href="/menu#pickup"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-espresso-900 px-6 py-2.5 text-xs font-semibold uppercase tracking-widest text-espresso-950 transition hover:bg-espresso-950 hover:text-crema-50"
            >
              Order Local Pick-Up
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
