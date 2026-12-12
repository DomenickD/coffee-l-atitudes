"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import { NewsletterSignupForm } from "./NewsletterSignupForm";

/**
 * Prominent on-page Newsletter Signup band positioned above the footer on the
 * Home page, sharing the exact same submission & validation handler as the
 * footer form (`NewsletterSignupForm`).
 */
export function NewsletterSignupBand() {
  return (
    <section
      aria-labelledby="home-newsletter-heading"
      data-testid="home-newsletter-section"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="relative overflow-hidden rounded-3xl border border-espresso-800 bg-espresso-950 px-6 py-10 text-crema-50 shadow-xl sm:px-10 sm:py-12 lg:px-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-terracotta-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-canopy-600/20 blur-3xl"
        />

        <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-crema-300/30 bg-white/5 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.22em] text-crema-300">
              <Sparkles className="h-3.5 w-3.5 text-terracotta-400" />
              The Harvest Dispatch
            </span>
            <h2
              id="home-newsletter-heading"
              className="mt-3 font-serif text-[clamp(1.65rem,3.6vw,2.5rem)] font-semibold leading-tight tracking-tight text-white"
            >
              Stay in the Loop with Fresh Roasts &amp; Monthly Specials
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-crema-200/85 sm:text-base">
              Be the first to know when rare single-origin micro-lots drop,
              seasonal café drinks launch, and Saturday cuppings open up in
              Tampa.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur-sm sm:p-6">
              <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.22em] text-crema-300">
                No spam — just good coffee notes from James &amp; Olga
              </p>
              <NewsletterSignupForm
                source="home-band"
                variant="prominent"
                testIdPrefix="home"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
