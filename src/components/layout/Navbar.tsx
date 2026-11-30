"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/components/cart/CartContext";
import { AmbientAudioToggle } from "@/components/audio/AmbientAudioToggle";
import { CoffeeLatitudesLogo } from "@/components/brand/CoffeeLatitudesLogo";

const NAV_LINKS = [
  { href: "/", label: "HOME" },
  { href: "/menu", label: "MENU" },
  { href: "/shop", label: "SHOP" },
  { href: "/origins", label: "ORIGINS" },
  { href: "/about", label: "ABOUT" },
  { href: "/#contact", label: "CONTACT" },
];

export function Navbar() {
  const pathname = usePathname();
  const { itemCount, openCart } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeHash, setActiveHash] = useState("");

  // Track URL hash so only CONTACT (not HOME) highlights when jumping to /#contact
  useEffect(() => {
    const syncHash = () => setActiveHash(window.location.hash || "");
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  // Clear hash state when navigating away from home
  useEffect(() => {
    if (pathname !== "/") {
      setActiveHash("");
    }
    setMobileMenuOpen(false);
  }, [pathname]);

  // Close mobile menu on Escape
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  function isLinkActive(href: string): boolean {
    if (href === "/#contact") {
      return pathname === "/" && activeHash === "#contact";
    }
    if (href === "/") {
      return pathname === "/" && activeHash !== "#contact";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header
      data-testid="site-header"
      className="fixed inset-x-0 top-0 z-40 border-b border-white/15 bg-espresso-950 shadow-lg"
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Coffee Latitudes Yin-Yang Bean Logo & Wordmark */}
        <Link
          href="/"
          onClick={() => setActiveHash("")}
          className="group flex items-center gap-3 text-white"
          aria-label="Coffee Latitudes Home"
        >
          <CoffeeLatitudesLogo className="h-10 w-10 flex-shrink-0 text-crema-100 transition group-hover:text-crema-300" />
          <span className="flex flex-col leading-none">
            <span className="font-serif text-base font-semibold tracking-[0.16em] text-white sm:text-lg">
              COFFEE LATITUDES
            </span>
            <span className="mt-1 font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-crema-100">
              Farm-to-Cup Roastery
            </span>
          </span>
        </Link>

        {/* Primary Desktop Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-6 lg:gap-7 md:flex"
        >
          {NAV_LINKS.map((link) => {
            const active = isLinkActive(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                data-active={active ? "true" : "false"}
                onClick={() => {
                  if (link.href === "/#contact") {
                    setActiveHash("#contact");
                  } else {
                    setActiveHash("");
                  }
                }}
                className={`border-b-2 py-1 text-xs font-semibold tracking-[0.2em] transition ${
                  active
                    ? "border-crema-300 text-crema-300"
                    : "border-transparent text-white/90 hover:text-crema-200"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Audio Toggle + Bag Button + Mobile Hamburger */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <AmbientAudioToggle compact={false} />

          <button
            type="button"
            onClick={openCart}
            data-testid="cart-open-button"
            aria-label={`Open bag (${itemCount} items)`}
            className="relative inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:border-crema-300 hover:bg-white/20"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Bag</span>
            <span
              data-testid="cart-badge"
              className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-terracotta-500 px-1 text-[11px] font-bold text-white"
            >
              {itemCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            data-testid="mobile-menu-toggle"
            className="inline-flex rounded-full border border-white/30 bg-white/10 p-2 text-white transition hover:border-crema-300 md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          data-testid="mobile-nav"
          className="border-t border-white/15 bg-espresso-950 px-6 py-4 shadow-xl md:hidden"
        >
          <div className="flex flex-col space-y-2">
            {NAV_LINKS.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => {
                    if (link.href === "/#contact") {
                      setActiveHash("#contact");
                    } else {
                      setActiveHash("");
                    }
                    setMobileMenuOpen(false);
                  }}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold tracking-[0.2em] transition ${
                    active
                      ? "bg-white/10 text-crema-300"
                      : "text-crema-100 hover:bg-white/5 hover:text-crema-300"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
