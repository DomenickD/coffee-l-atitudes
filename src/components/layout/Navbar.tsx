"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/components/cart/CartContext";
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
  const headerRef = useRef<HTMLElement | null>(null);

  // Track URL hash so only CONTACT (not HOME) highlights when jumping to /#contact
  useEffect(() => {
    const syncHash = () => setActiveHash(window.location.hash || "");
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  // Clear hash state & close mobile drawer when navigating to a new route
  useEffect(() => {
    if (pathname !== "/") {
      setActiveHash("");
    }
    setMobileMenuOpen(false);
  }, [pathname]);

  // Close mobile menu on Escape or click/tap outside the header
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (
        headerRef.current &&
        e.target instanceof Node &&
        !headerRef.current.contains(e.target)
      ) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
    };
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
    <>
      <header
        ref={headerRef}
        data-testid="site-header"
        className="fixed inset-x-0 top-0 z-40 border-b border-white/15 bg-espresso-950 shadow-lg"
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-2 px-2 min-[365px]:px-4 sm:px-6 lg:px-8">
          {/* Coffee Latitudes Yin-Yang Bean Logo & Wordmark */}
          <Link
            href="/"
            onClick={() => {
              setActiveHash("");
              setMobileMenuOpen(false);
            }}
            className="group flex min-w-0 items-center gap-1.5 text-white sm:gap-3"
            aria-label="Coffee Latitudes Home"
          >
            <CoffeeLatitudesLogo className="h-9 w-9 flex-shrink-0 text-crema-100 transition group-hover:text-crema-300 sm:h-10 sm:w-10" />
            <span className="flex min-w-0 flex-col leading-none">
              <span className="truncate font-serif text-[clamp(10px,3.3vw,14px)] font-semibold tracking-[0.09em] text-white sm:text-lg sm:tracking-[0.16em]">
                COFFEE LATITUDES
              </span>
              <span className="mt-1 truncate font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-crema-100 sm:text-[10px] sm:tracking-[0.24em]">
                Farm-to-Cup Roastery
              </span>
            </span>
          </Link>

          {/* Primary Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-6 lg:flex lg:gap-7"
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
                  className={`inline-flex min-h-11 items-center border-b-2 py-1 text-xs font-semibold tracking-[0.2em] transition ${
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

          {/* Bag Button + Mobile Hamburger (>= 44x44 touch targets) */}
          <div className="flex flex-shrink-0 items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openCart();
              }}
              data-testid="cart-open-button"
              aria-label={`Open bag (${itemCount} items)`}
              className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full border border-white/35 bg-white/10 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:border-crema-300 hover:bg-white/20 sm:px-3.5"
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
              aria-controls="mobile-nav-drawer"
              data-testid="mobile-menu-toggle"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white transition hover:border-crema-300 lg:hidden"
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
            id="mobile-nav-drawer"
            aria-label="Mobile Navigation"
            data-testid="mobile-nav"
            className="max-h-[calc(100svh-5rem)] overflow-y-auto border-t border-white/15 bg-espresso-950 px-4 py-4 shadow-xl lg:hidden"
          >
            <div className="flex flex-col space-y-1.5">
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
                    className={`flex min-h-[44px] items-center rounded-xl px-4 py-2.5 text-sm font-semibold tracking-[0.18em] transition ${
                      active
                        ? "bg-white/15 text-crema-300"
                        : "text-crema-100 hover:bg-white/10 hover:text-crema-300"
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

      {/* Dimmed backdrop for closing mobile drawer on outside tap */}
      {mobileMenuOpen && (
        <div
          aria-hidden="true"
          data-testid="mobile-nav-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 top-20 z-30 bg-espresso-950/60 backdrop-blur-[2px] lg:hidden"
        />
      )}
    </>
  );
}
