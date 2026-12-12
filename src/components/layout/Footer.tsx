"use client";

import React from "react";
import Link from "next/link";
import { Clock, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { CoffeeLatitudesLogo } from "@/components/brand/CoffeeLatitudesLogo";
import { NewsletterSignupForm } from "@/components/newsletter/NewsletterSignupForm";
import { NAV_CONFIG } from "@/config/siteConfig";
import {
  STORE_ADDRESS,
  STORE_EMAIL,
  STORE_GOOGLE_MAPS_URL,
  STORE_PHONE,
  STORE_PHONE_HREF,
} from "@/lib/square/client";

export function Footer() {
  return (
    <footer
      id="contact"
      className="scroll-mt-24 border-t border-espresso-800 bg-espresso-950 text-crema-200"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3 md:gap-12">
          {/* Brand & Tampa Café Info */}
          <div className="min-w-0">
            <Link href="/" className="inline-flex items-center gap-3">
              <CoffeeLatitudesLogo className="h-9 w-9 flex-shrink-0 text-crema-100 sm:h-10 sm:w-10" />
              <span className="font-serif text-xl font-semibold tracking-[0.12em] text-white sm:text-2xl sm:tracking-[0.14em]">
                COFFEE LATITUDES
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-crema-200/85">
              Neighborhood café &amp; small-batch specialty roastery in Tampa,
              Florida. Celebrate the moment it hits your lips.
            </p>
            <div className="mt-5 space-y-2.5 text-sm">
              <a
                href={STORE_GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start gap-2.5 py-0.5 text-crema-200/90 transition hover:text-white"
              >
                <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-crema-300" />
                <span className="break-words underline decoration-crema-400/50 underline-offset-2 group-hover:decoration-white">
                  {STORE_ADDRESS}
                  <ExternalLink className="ml-1 inline h-3 w-3 opacity-70" />
                </span>
              </a>
              <p className="flex items-start gap-2.5 text-crema-200/85">
                <Clock className="mt-0.5 h-4 w-4 flex-shrink-0 text-crema-300" />
                <span>Mon–Fri 7am–6pm • Sat 8am–5pm • Sun 9am–5pm</span>
              </p>
              <a
                href={STORE_PHONE_HREF}
                className="flex min-h-[36px] items-center gap-2.5 text-crema-300 hover:text-white"
              >
                <Phone className="h-4 w-4 flex-shrink-0" />
                {STORE_PHONE}
              </a>
              <a
                href={`mailto:${STORE_EMAIL}`}
                className="flex min-h-[36px] items-center gap-2.5 break-all text-crema-300 hover:text-white"
              >
                <Mail className="h-4 w-4 flex-shrink-0" />
                {STORE_EMAIL}
              </a>
            </div>
          </div>

          {/* Public Navigation */}
          <div className="grid grid-cols-2 gap-6 text-sm">
            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.22em] text-crema-300">
                Shop &amp; Café
              </h3>
              <ul className="mt-4 space-y-1.5">
                <li>
                  <Link
                    href="/menu#pickup"
                    className="inline-flex min-h-[36px] items-center hover:text-white"
                  >
                    Order Local Pick-Up
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shop?category=bagged-coffee&roast=light"
                    className="inline-flex min-h-[36px] items-center hover:text-white"
                  >
                    Light Roasts
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shop?category=bagged-coffee&roast=medium"
                    className="inline-flex min-h-[36px] items-center hover:text-white"
                  >
                    Medium Roasts
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shop?category=bagged-coffee&roast=dark"
                    className="inline-flex min-h-[36px] items-center hover:text-white"
                  >
                    Dark Roasts
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shop?category=merch"
                    className="inline-flex min-h-[36px] items-center hover:text-white"
                  >
                    Brewers &amp; Merch
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.22em] text-crema-300">
                Roastery
              </h3>
              <ul className="mt-4 space-y-1.5">
                <li>
                  <Link
                    href="/origins"
                    className="inline-flex min-h-[36px] items-center hover:text-white"
                  >
                    Origins Map &amp; Stories
                  </Link>
                </li>
                <li>
                  <Link
                    href="/about"
                    className="inline-flex min-h-[36px] items-center hover:text-white"
                  >
                    About Us &amp; Craft
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shop?category=subscriptions"
                    className="inline-flex min-h-[36px] items-center hover:text-white"
                  >
                    Subscriptions &amp; Samplers
                  </Link>
                </li>
                <li>
                  <Link
                    href="/events"
                    className="inline-flex min-h-[36px] items-center hover:text-white"
                  >
                    For Tampa Locals
                  </Link>
                </li>
                {NAV_CONFIG.showWholesaleFooterLink && (
                  <li data-testid="footer-wholesale-link">
                    <Link
                      href="/#wholesale"
                      className="inline-flex min-h-[36px] items-center hover:text-white"
                    >
                      Tampa Bay Wholesale
                    </Link>
                  </li>
                )}
              </ul>
            </div>
          </div>

          {/* Stay in the Loop Newsletter (shared handler with Home Newsletter band) */}
          <div className="min-w-0">
            <h3 className="font-mono text-xs uppercase tracking-[0.22em] text-crema-300">
              Stay in the Loop
            </h3>
            <p className="mt-3 text-sm text-crema-200/85">
              Get menu updates, new single-origin releases, local Tampa event
              schedules, and coffee brewing tips straight from James.
            </p>
            <NewsletterSignupForm
              source="footer"
              variant="compact"
              testIdPrefix="footer"
            />
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-8 text-center text-xs text-crema-200/70 sm:mt-12 sm:flex-row sm:text-left">
          <p>
            © {new Date().getFullYear()} Coffee Latitudes LLC
            (coffeelatitudes.com). All rights reserved.
          </p>
          <p className="font-mono">
            Tampa, FL • Light, Medium, Dark &amp; Decaf Small-Batch Roastery
          </p>
        </div>
      </div>
    </footer>
  );
}
