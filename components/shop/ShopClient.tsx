"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
<<<<<<< HEAD
import type { Product } from "@/lib/types";
import { getCategoryLabel } from "@/lib/utils";
=======
import { PRODUCTS } from "@/lib/products";
import { Category } from "@/lib/types";
import { CATEGORY_LABELS, CATEGORY_LIST } from "@/lib/utils";
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
import Filters, { FilterState, PRICE_RANGES } from "./Filters";
import SortDropdown, { SortValue } from "./SortDropdown";
import ProductGrid from "./ProductGrid";

const DEFAULT_FILTERS: FilterState = {
  category: "all",
  brands: [],
  priceRange: "all",
<<<<<<< HEAD
=======
  minRating: 0,
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
  inStockOnly: false,
};

const PRODUCTS_PER_PAGE = 12;

<<<<<<< HEAD
interface ShopClientProps {
  products: Product[];
}

export default function ShopClient({ products }: ShopClientProps) {
=======
function isValidCategory(value: string | null): value is Category {
  return !!value && (CATEGORY_LIST as string[]).includes(value);
}

export default function ShopClient() {
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
  const searchParams = useSearchParams();
  const initialCategoryParam = searchParams.get("category");
  const initialBrandParam = searchParams.get("brand");
  const initialSortParam = searchParams.get("sort") as SortValue | null;
  const dealsOnly = initialCategoryParam === "deals";

  const [filters, setFilters] = useState<FilterState>(() => ({
    ...DEFAULT_FILTERS,
<<<<<<< HEAD
    category: initialCategoryParam && products.some((product) => product.category === initialCategoryParam)
      ? initialCategoryParam
      : "all",
=======
    category: isValidCategory(initialCategoryParam) ? initialCategoryParam : "all",
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
    brands: initialBrandParam ? [initialBrandParam] : [],
  }));
  const [sort, setSort] = useState<SortValue>(initialSortParam || "featured");
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const brandOptions = useMemo(
<<<<<<< HEAD
    () => Array.from(new Set(products.map((product) => product.brand).filter(Boolean))).sort(),
    [products]
  );
  const categories = useMemo(
    () => Array.from(new Set(products.map((product) => product.category))).sort(),
    [products]
=======
    () => Array.from(new Set(PRODUCTS.map((p) => p.brand))).sort(),
    []
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
  );

  function handleFilterChange(next: Partial<FilterState>) {
    setPage(1);
    setFilters((prev) => ({ ...prev, ...next }));
  }

  function handleReset() {
    setPage(1);
    setFilters(DEFAULT_FILTERS);
  }

  function handleSortChange(next: SortValue) {
    setPage(1);
    setSort(next);
  }

  const filtered = useMemo(() => {
    const range = PRICE_RANGES.find((r) => r.value === filters.priceRange) || PRICE_RANGES[0];

<<<<<<< HEAD
    let list = products.filter((p) => {
=======
    let list = PRODUCTS.filter((p) => {
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
      if (dealsOnly && !p.badges.includes("SALE")) return false;
      if (filters.category !== "all" && p.category !== filters.category) return false;
      if (filters.brands.length > 0 && !filters.brands.includes(p.brand)) return false;
      if (p.price < range.min || p.price > range.max) return false;
<<<<<<< HEAD
=======
      if (filters.minRating > 0 && p.rating < filters.minRating) return false;
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
      if (filters.inStockOnly && p.stock <= 0) return false;
      return true;
    });

    switch (sort) {
      case "newest":
        list = [...list].sort((a, b) => (a.id < b.id ? 1 : -1));
        break;
      case "price-asc":
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list = [...list].sort((a, b) => b.price - a.price);
        break;
<<<<<<< HEAD
=======
      case "rating":
        list = [...list].sort((a, b) => b.rating - a.rating);
        break;
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
      case "popular":
        list = [...list].sort((a, b) => b.reviewsCount - a.reviewsCount);
        break;
      case "discount": {
<<<<<<< HEAD
        const disc = (p: Product) =>
=======
        const disc = (p: (typeof PRODUCTS)[number]) =>
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
          p.oldPrice ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0;
        list = [...list].sort((a, b) => disc(b) - disc(a));
        break;
      }
      default:
        break;
    }

    return list;
<<<<<<< HEAD
  }, [filters, sort, dealsOnly, products]);
=======
  }, [filters, sort, dealsOnly]);
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86

  const pageCount = Math.ceil(filtered.length / PRODUCTS_PER_PAGE);
  const currentPage = Math.min(page, Math.max(pageCount, 1));
  const paginatedProducts = filtered.slice(
    (currentPage - 1) * PRODUCTS_PER_PAGE,
    currentPage * PRODUCTS_PER_PAGE
  );

  const heading = dealsOnly
    ? "Deals & Offers"
    : filters.category !== "all"
<<<<<<< HEAD
    ? getCategoryLabel(filters.category)
=======
    ? CATEGORY_LABELS[filters.category]
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
    : "Shop All";

  return (
    <div className="container-edge section-pad !pt-8">
      <div className="mb-8">
        <p className="eyebrow mb-2">Shop</p>
        <h1 className="font-display text-3xl text-ink sm:text-4xl">{heading}</h1>
        <p className="mt-2 text-sm text-muted">
          {filtered.length} products
          {filtered.length > 0 && (
            <span>
              {" "}
              · Showing {(currentPage - 1) * PRODUCTS_PER_PAGE + 1}–
              {Math.min(currentPage * PRODUCTS_PER_PAGE, filtered.length)}
            </span>
          )}
        </p>
      </div>

      <div className="flex flex-col gap-8 lg:flex-row">
        <Filters
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleReset}
          brandOptions={brandOptions}
<<<<<<< HEAD
          categories={categories}
=======
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
          className="hidden w-64 shrink-0 lg:flex"
        />

        <div className="flex-1">
          <div className="mb-5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="flex items-center gap-2 border border-line/30 px-4 py-2 text-xs font-semibold uppercase tracking-wide lg:hidden"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M4 6h16M7 12h10M10 18h4" />
              </svg>
              Filter
            </button>
            <div className="ml-auto">
              <SortDropdown value={sort} onChange={handleSortChange} />
            </div>
          </div>

          <ProductGrid products={paginatedProducts} />

          {pageCount > 1 && (
            <nav aria-label="Shop pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(current - 1, 1))}
                disabled={currentPage === 1}
                className="border border-line/30 px-3 py-2 text-sm font-medium text-ink transition-colors hover:border-brand-blue hover:text-brand-blue disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
                <button
                  key={pageNumber}
                  type="button"
                  onClick={() => setPage(pageNumber)}
                  aria-current={currentPage === pageNumber ? "page" : undefined}
                  className={
                    currentPage === pageNumber
                      ? "border border-brand-blue bg-brand-blue px-3 py-2 text-sm font-semibold text-white"
                      : "border border-line/30 px-3 py-2 text-sm font-medium text-ink transition-colors hover:border-brand-blue hover:text-brand-blue"
                  }
                >
                  {pageNumber}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPage((current) => Math.min(current + 1, pageCount))}
                disabled={currentPage === pageCount}
                className="border border-line/30 px-3 py-2 text-sm font-medium text-ink transition-colors hover:border-brand-blue hover:text-brand-blue disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </nav>
          )}
        </div>
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[70] flex lg:hidden">
          <div className="w-[85%] max-w-sm overflow-y-auto bg-white px-5 py-5 animate-slideUp">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display text-lg">Filter</span>
              <button aria-label="Close filters" onClick={() => setMobileFiltersOpen(false)} className="h-9 w-9">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
            <Filters
              filters={filters}
              onChange={handleFilterChange}
              onReset={handleReset}
              brandOptions={brandOptions}
<<<<<<< HEAD
              categories={categories}
=======
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
            />
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="btn-dark mt-6 w-full"
            >
              SHOW {filtered.length} RESULTS
            </button>
          </div>
          <button
            aria-label="Close filters overlay"
            className="flex-1 bg-black/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
        </div>
      )}
    </div>
  );
}
