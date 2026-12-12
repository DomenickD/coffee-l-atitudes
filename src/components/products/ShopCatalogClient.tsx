"use client";

import React, { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Globe2, Search, X } from "lucide-react";
import { ProductCard } from "./ProductCard";
import { NormalizedProduct } from "@/lib/square/types";
import { OriginContinent } from "@/lib/origins/types";

export type OriginLookupMap = Record<
  string,
  { slug: string; country: string; region: string; continent: OriginContinent }
>;

interface ShopCatalogClientProps {
  products: NormalizedProduct[];
  originLookup?: OriginLookupMap;
}

const ITEMS_PER_PAGE = 12;

export function ShopCatalogClient({
  products,
  originLookup = {},
}: ShopCatalogClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const paramCategory = searchParams.get("category") || "all";
  const paramRoast = searchParams.get("roast") || "all";
  const paramOrigin = searchParams.get("origin") || "all";
  const paramQuery = searchParams.get("q") || "";
  const paramPage = Math.max(
    1,
    Number.parseInt(searchParams.get("page") || "1", 10) || 1
  );

  const [activeCategory, setActiveCategory] = useState<string>(paramCategory);
  const [activeRoast, setActiveRoast] = useState<string>(paramRoast);
  const [activeOrigin, setActiveOrigin] = useState<string>(paramOrigin);
  const [searchQuery, setSearchQuery] = useState<string>(paramQuery);
  const [page, setPage] = useState<number>(paramPage);

  // Keep state synced when deep links / nav links change URL searchParams
  useEffect(() => {
    setActiveCategory(paramCategory);
    setActiveRoast(paramRoast);
    setActiveOrigin(paramOrigin);
    setSearchQuery(paramQuery);
    setPage(paramPage);
  }, [paramCategory, paramRoast, paramOrigin, paramQuery, paramPage]);

  function updateUrl(next: {
    category?: string;
    roast?: string;
    origin?: string;
    q?: string;
    page?: number;
  }) {
    const cat = next.category ?? activeCategory;
    const roast = next.roast ?? activeRoast;
    const orig = next.origin ?? activeOrigin;
    const q = next.q ?? searchQuery;
    const nextPage = next.page ?? 1;

    const params = new URLSearchParams();
    if (cat && cat !== "all") params.set("category", cat);
    if (roast && roast !== "all") params.set("roast", roast);
    if (orig && orig !== "all") params.set("origin", orig);
    if (q.trim()) params.set("q", q.trim());
    if (nextPage > 1) params.set("page", String(nextPage));

    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const availableCountries = useMemo(() => {
    const set = new Set<string>();
    for (const p of products) {
      const meta = originLookup[p.id];
      if (meta?.country) set.add(meta.country);
    }
    return Array.from(set).sort();
  }, [products, originLookup]);

  const filtered = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return products.filter((p) => {
      if (activeCategory !== "all" && p.category.slug !== activeCategory) {
        return false;
      }
      if (activeRoast !== "all") {
        const level = (p.roastLevel || "").toLowerCase();
        if (!level.includes(activeRoast.toLowerCase())) {
          return false;
        }
      }
      if (activeOrigin !== "all") {
        const meta = originLookup[p.id];
        if (!meta) return false;
        const target = activeOrigin.toLowerCase();
        const matchesContinent = meta.continent.toLowerCase() === target;
        const matchesCountry = meta.country.toLowerCase() === target;
        const matchesSlug = meta.slug.toLowerCase() === target;
        if (!matchesContinent && !matchesCountry && !matchesSlug) {
          return false;
        }
      }
      if (normalizedQuery) {
        const meta = originLookup[p.id];
        const haystack = [
          p.name,
          p.description,
          p.origin || "",
          meta?.country || "",
          meta?.region || "",
          p.roastLevel || "",
          p.category.name,
          ...p.tastingNotes,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(normalizedQuery)) {
          return false;
        }
      }
      return true;
    });
  }, [products, activeCategory, activeRoast, activeOrigin, searchQuery, originLookup]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * ITEMS_PER_PAGE;
  const pageItems = filtered.slice(startIdx, startIdx + ITEMS_PER_PAGE);

  const categoryTabs = [
    { slug: "all", label: "All Offerings" },
    { slug: "bagged-coffee", label: "Bagged Coffee" },
    { slug: "subscriptions", label: "Subscriptions & Samplers" },
    { slug: "merch", label: "Merch & Brewing Gear" },
  ];

  const roastTabs = [
    { slug: "all", label: "All Roasts" },
    { slug: "light", label: "Light Roast" },
    { slug: "medium", label: "Medium Roast" },
    { slug: "dark", label: "Dark Roast" },
    { slug: "decaf", label: "Decaf" },
  ];

  const showCoffeeFilters =
    activeCategory !== "merch" && activeCategory !== "subscriptions";

  return (
    <div>
      {/* Search + Category Filter Tabs */}
      <div className="mb-6 space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Shop categories"
            className="flex flex-wrap items-center gap-2"
          >
            {categoryTabs.map((tab) => {
              const isActive = activeCategory === tab.slug;
              return (
                <button
                  key={tab.slug}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  data-testid={`shop-tab-${tab.slug}`}
                  onClick={() => {
                    const resetCoffeeFilters =
                      tab.slug === "merch" || tab.slug === "subscriptions";
                    const nextRoast = resetCoffeeFilters ? "all" : activeRoast;
                    const nextOrigin = resetCoffeeFilters
                      ? "all"
                      : activeOrigin;
                    setActiveCategory(tab.slug);
                    setActiveRoast(nextRoast);
                    setActiveOrigin(nextOrigin);
                    setPage(1);
                    updateUrl({
                      category: tab.slug,
                      roast: nextRoast,
                      origin: nextOrigin,
                      page: 1,
                    });
                  }}
                  className={`min-h-[44px] rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-widest transition sm:min-h-0 sm:px-5 sm:py-2.5 ${
                    isActive
                      ? "bg-espresso-950 text-crema-50 shadow-sm"
                      : "border border-crema-300 bg-white text-espresso-800 hover:border-espresso-900"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Catalog Search */}
          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-600" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                const val = e.target.value;
                setSearchQuery(val);
                setPage(1);
                updateUrl({ q: val, page: 1 });
              }}
              placeholder="Search origins, blends, gear..."
              aria-label="Search shop catalog"
              data-testid="shop-search-input"
              className="min-h-[44px] w-full rounded-full border border-crema-300 bg-white py-2.5 pl-10 pr-10 text-base text-espresso-950 placeholder:text-espresso-600/60 focus:border-espresso-900 focus:outline-none sm:text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setPage(1);
                  updateUrl({ q: "", page: 1 });
                }}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-espresso-600 hover:text-espresso-950"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Roast Level + Origin Sub-Filters + Count */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {showCoffeeFilters ? (
            <div className="flex flex-wrap items-center gap-3">
              <div
                aria-label="Filter by roast level"
                className="flex flex-wrap items-center gap-1.5"
              >
                {roastTabs.map((roast) => {
                  const isActive =
                    activeRoast.toLowerCase() === roast.slug.toLowerCase();
                  return (
                    <button
                      key={roast.slug}
                      type="button"
                      data-testid={`roast-tab-${roast.slug}`}
                      onClick={() => {
                        const nextCat =
                          roast.slug !== "all" && activeCategory === "all"
                            ? "bagged-coffee"
                            : activeCategory;
                        setActiveRoast(roast.slug);
                        setActiveCategory(nextCat);
                        setPage(1);
                        updateUrl({
                          category: nextCat,
                          roast: roast.slug,
                          page: 1,
                        });
                      }}
                      className={`min-h-[40px] rounded-full px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wider transition sm:min-h-0 sm:py-1.5 ${
                        isActive
                          ? "bg-terracotta-600 text-white"
                          : "bg-crema-100 text-espresso-800 hover:bg-crema-200"
                      }`}
                    >
                      {roast.label}
                    </button>
                  );
                })}
              </div>

              {/* Origin Filter (Continent / Country) */}
              {availableCountries.length > 0 && (
                <div className="inline-flex items-center gap-1.5">
                  <Globe2 className="h-3.5 w-3.5 text-canopy-700" />
                  <label htmlFor="shop-origin-filter" className="sr-only">
                    Filter by Origin
                  </label>
                  <select
                    id="shop-origin-filter"
                    data-testid="shop-origin-filter"
                    value={activeOrigin}
                    onChange={(e) => {
                      const val = e.target.value;
                      const nextCat =
                        val !== "all" && activeCategory === "all"
                          ? "bagged-coffee"
                          : activeCategory;
                      setActiveOrigin(val);
                      setActiveCategory(nextCat);
                      setPage(1);
                      updateUrl({
                        category: nextCat,
                        origin: val,
                        page: 1,
                      });
                    }}
                    className="min-h-[44px] rounded-full border border-crema-300 bg-white px-3.5 py-2 text-base font-semibold text-espresso-900 focus:border-espresso-900 focus:outline-none sm:min-h-0 sm:py-1.5 sm:text-[11px] sm:uppercase sm:tracking-wider"
                  >
                    <option value="all">Origin: All</option>
                    <optgroup label="By Region">
                      <option value="americas">Central &amp; South America</option>
                      <option value="africa">Africa</option>
                      <option value="asia-arabia">Asia &amp; Arabia</option>
                    </optgroup>
                    <optgroup label="By Country">
                      {availableCountries.map((country) => (
                        <option key={country} value={country.toLowerCase()}>
                          {country}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>
              )}
            </div>
          ) : (
            <div />
          )}

          <p
            data-testid="shop-results-count"
            className="font-mono text-xs text-espresso-700"
          >
            {filtered.length === 0
              ? "0 items"
              : `Showing ${startIdx + 1}–${Math.min(
                  startIdx + ITEMS_PER_PAGE,
                  filtered.length
                )} of ${filtered.length} items`}
          </p>
        </div>
      </div>

      {/* Product Grid */}
      {pageItems.length === 0 ? (
        <div className="rounded-2xl border border-crema-200 bg-white py-16 text-center">
          <p className="font-serif text-lg text-espresso-900">
            No products match this filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory("all");
              setActiveRoast("all");
              setActiveOrigin("all");
              setSearchQuery("");
              setPage(1);
              updateUrl({
                category: "all",
                roast: "all",
                origin: "all",
                q: "",
                page: 1,
              });
            }}
            className="mt-4 rounded-full bg-espresso-950 px-5 py-2 text-xs font-semibold uppercase tracking-widest text-crema-50"
          >
            Show All Offerings
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {pageItems.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <nav
              aria-label="Shop pagination"
              data-testid="shop-pagination"
              className="mt-12 flex items-center justify-center gap-2"
            >
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => {
                  const prev = safePage - 1;
                  setPage(prev);
                  updateUrl({ page: prev });
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex items-center gap-1 rounded-full border border-crema-300 bg-white px-4 py-2 text-xs font-semibold text-espresso-800 transition hover:border-espresso-900 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (num) => (
                  <button
                    key={num}
                    type="button"
                    aria-current={num === safePage ? "page" : undefined}
                    onClick={() => {
                      setPage(num);
                      updateUrl({ page: num });
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className={`h-9 w-9 rounded-full text-xs font-semibold transition ${
                      num === safePage
                        ? "bg-espresso-950 text-crema-50"
                        : "border border-crema-300 bg-white text-espresso-800 hover:border-espresso-900"
                    }`}
                  >
                    {num}
                  </button>
                )
              )}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => {
                  const next = safePage + 1;
                  setPage(next);
                  updateUrl({ page: next });
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex items-center gap-1 rounded-full border border-crema-300 bg-white px-4 py-2 text-xs font-semibold text-espresso-800 transition hover:border-espresso-900 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
