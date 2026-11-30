"use client";

import React, { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { ProductCard } from "./ProductCard";
import { NormalizedProduct } from "@/lib/square/types";

interface ShopCatalogClientProps {
  products: NormalizedProduct[];
}

const ITEMS_PER_PAGE = 12;

export function ShopCatalogClient({ products }: ShopCatalogClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const paramCategory = searchParams.get("category") || "all";
  const paramRoast = searchParams.get("roast") || "all";
  const paramQuery = searchParams.get("q") || "";
  const paramPage = Math.max(
    1,
    Number.parseInt(searchParams.get("page") || "1", 10) || 1
  );

  const [activeCategory, setActiveCategory] = useState<string>(paramCategory);
  const [activeRoast, setActiveRoast] = useState<string>(paramRoast);
  const [searchQuery, setSearchQuery] = useState<string>(paramQuery);
  const [page, setPage] = useState<number>(paramPage);

  // Keep state synced when deep links / nav links change URL searchParams
  useEffect(() => {
    setActiveCategory(paramCategory);
    setActiveRoast(paramRoast);
    setSearchQuery(paramQuery);
    setPage(paramPage);
  }, [paramCategory, paramRoast, paramQuery, paramPage]);

  function updateUrl(next: {
    category?: string;
    roast?: string;
    q?: string;
    page?: number;
  }) {
    const cat = next.category ?? activeCategory;
    const roast = next.roast ?? activeRoast;
    const q = next.q ?? searchQuery;
    const nextPage = next.page ?? 1;

    const params = new URLSearchParams();
    if (cat && cat !== "all") params.set("category", cat);
    if (roast && roast !== "all") params.set("roast", roast);
    if (q.trim()) params.set("q", q.trim());
    if (nextPage > 1) params.set("page", String(nextPage));

    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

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
      if (normalizedQuery) {
        const haystack = [
          p.name,
          p.description,
          p.origin || "",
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
  }, [products, activeCategory, activeRoast, searchQuery]);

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
                    const nextRoast =
                      tab.slug === "merch" || tab.slug === "subscriptions"
                        ? "all"
                        : activeRoast;
                    setActiveCategory(tab.slug);
                    setActiveRoast(nextRoast);
                    setPage(1);
                    updateUrl({
                      category: tab.slug,
                      roast: nextRoast,
                      page: 1,
                    });
                  }}
                  className={`rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-widest transition ${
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
              className="w-full rounded-full border border-crema-300 bg-white py-2.5 pl-10 pr-9 text-sm text-espresso-950 placeholder:text-espresso-600/60 focus:border-espresso-900 focus:outline-none"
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

        {/* Roast Level Sub-Filter + Count */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {activeCategory !== "merch" && activeCategory !== "subscriptions" ? (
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
                    className={`rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition ${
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
              setSearchQuery("");
              setPage(1);
              updateUrl({ category: "all", roast: "all", q: "", page: 1 });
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
