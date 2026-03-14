import { useState, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { ProductCard } from "@/components/ProductCard";
import { products, categories, brands } from "@/data/products";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";

type SortOption = "price-asc" | "price-desc" | "newest" | "popularity";

/* ── Hover dropdown filter button ── */
function FilterDropdown({
  label,
  activeLabel,
  children,
}: {
  label: string;
  activeLabel?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setOpen(true);
  };
  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => setOpen(false), 120);
  };

  return (
    <div
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-md border transition-colors ${
          activeLabel
            ? "border-primary bg-primary/5 text-primary"
            : "border-foreground/10 text-foreground hover:border-foreground/25 hover:bg-muted/50"
        }`}
      >
        <span>{activeLabel ? `${label}: ${activeLabel}` : label}</span>
        <ChevronDown className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1 z-50 min-w-[160px] bg-background border border-foreground/[0.10] rounded-lg shadow-lg py-1 overflow-hidden">
          {children}
        </div>
      )}
    </div>
  );
}

export default function ProductListingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const activeCategory = searchParams.get("category") || "";
  const activeBrand = searchParams.get("brand") || "";
  const activeStock = searchParams.get("stock") || "";
  const activeSort = (searchParams.get("sort") || "popularity") as SortOption;
  const activeSearch = searchParams.get("search") || "";

  const setFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    setSearchParams(params);
  };

  const clearAll = () => {
    const params = new URLSearchParams(searchParams);
    params.delete("category");
    params.delete("brand");
    params.delete("stock");
    params.delete("search");
    setSearchParams(params);
  };

  const hasActiveFilters = !!(activeCategory || activeBrand || activeStock || activeSearch);

  const filteredProducts = useMemo(() => {
    let result = [...products].filter((p) => p.isActive);

    if (activeSearch) {
      const q = activeSearch.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tags?.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (activeCategory) result = result.filter((p) => p.category === activeCategory);
    if (activeBrand) result = result.filter((p) => p.brand === activeBrand);
    if (activeStock === "in_stock") result = result.filter((p) => p.stockStatus === "in_stock");
    if (activeStock === "out_of_stock") result = result.filter((p) => p.stockStatus === "out_of_stock");

    switch (activeSort) {
      case "price-asc":
        result.sort((a, b) => a.sellingPrice - b.sellingPrice);
        break;
      case "price-desc":
        result.sort((a, b) => b.sellingPrice - a.sellingPrice);
        break;
      case "newest":
        result.sort((a, b) => (a.isNewArrival === b.isNewArrival ? 0 : a.isNewArrival ? -1 : 1));
        break;
      default:
        result.sort((a, b) => (a.isBestSeller === b.isBestSeller ? 0 : a.isBestSeller ? -1 : 1));
    }

    return result;
  }, [activeCategory, activeBrand, activeStock, activeSort]);

  const stockOptions = [
    { value: "", label: "All" },
    { value: "in_stock", label: "In Stock" },
    { value: "out_of_stock", label: "Out of Stock" },
  ];

  const dropdownItemClass = (isActive: boolean) =>
    `block w-full text-left text-xs px-4 py-2 transition-colors ${
      isActive
        ? "bg-primary/10 text-primary font-semibold"
        : "text-foreground hover:bg-muted"
    }`;

  /* ── Mobile filter panel ── */
  const MobileFilterPanel = () => (
    <div className="fixed inset-0 z-50 bg-background overflow-y-auto">
      <div className="flex items-center justify-between px-4 py-4 border-b border-foreground/[0.08]">
        <h2 className="text-sm font-bold">Filters</h2>
        <button onClick={() => setShowMobileFilters(false)}>
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 py-5 space-y-6">
        {/* Category */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Category</p>
          <div className="space-y-1">
            <button onClick={() => setFilter("category", "")} className={dropdownItemClass(!activeCategory)}>All Categories</button>
            {categories.map((c) => (
              <button key={c.slug} onClick={() => setFilter("category", c.name)} className={dropdownItemClass(activeCategory === c.name)}>
                {c.name}
              </button>
            ))}
          </div>
        </div>
        {/* Brand */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Brand</p>
          <div className="space-y-1">
            <button onClick={() => setFilter("brand", "")} className={dropdownItemClass(!activeBrand)}>All Brands</button>
            {brands.map((b) => (
              <button key={b} onClick={() => setFilter("brand", b)} className={dropdownItemClass(activeBrand === b)}>{b}</button>
            ))}
          </div>
        </div>
        {/* Stock */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Stock Status</p>
          <div className="space-y-1">
            {stockOptions.map((opt) => (
              <button key={opt.value} onClick={() => setFilter("stock", opt.value)} className={dropdownItemClass(activeStock === opt.value)}>
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 pb-6 flex gap-3">
        <button onClick={clearAll} className="flex-1 border border-foreground/15 py-2.5 rounded-md text-xs font-bold text-foreground">
          Clear All
        </button>
        <button onClick={() => setShowMobileFilters(false)} className="flex-1 bg-foreground text-background py-2.5 rounded-md text-xs font-bold">
          Apply
        </button>
      </div>
    </div>
  );

  return (
    <div className="pb-20 lg:pb-0">
      <div className="container py-6">

        {/* Page title */}
        <div className="mb-4">
          <h1 className="text-xl font-bold tracking-display">
            {activeSearch ? `Search: "${activeSearch}"` : activeCategory || "All Products"}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {filteredProducts.length} product{filteredProducts.length !== 1 ? "s" : ""}
          </p>
        </div>

        {/* ── Top filter bar ── */}
        <div className="flex flex-wrap items-center gap-2 mb-4 pb-4 border-b border-foreground/[0.08]">
          {/* Desktop dropdowns */}
          <div className="hidden sm:flex items-center gap-2 flex-wrap flex-1">
            {/* Category */}
            <FilterDropdown label="Category" activeLabel={activeCategory || undefined}>
              <button onClick={() => setFilter("category", "")} className={dropdownItemClass(!activeCategory)}>
                All Categories
              </button>
              {categories.map((c) => (
                <button key={c.slug} onClick={() => setFilter("category", c.name)} className={dropdownItemClass(activeCategory === c.name)}>
                  {c.name}
                </button>
              ))}
            </FilterDropdown>

            {/* Brand */}
            <FilterDropdown label="Brand" activeLabel={activeBrand || undefined}>
              <button onClick={() => setFilter("brand", "")} className={dropdownItemClass(!activeBrand)}>
                All Brands
              </button>
              {brands.map((b) => (
                <button key={b} onClick={() => setFilter("brand", b)} className={dropdownItemClass(activeBrand === b)}>
                  {b}
                </button>
              ))}
            </FilterDropdown>

            {/* Stock */}
            <FilterDropdown
              label="Stock"
              activeLabel={activeStock ? stockOptions.find((o) => o.value === activeStock)?.label : undefined}
            >
              {stockOptions.map((opt) => (
                <button key={opt.value} onClick={() => setFilter("stock", opt.value)} className={dropdownItemClass(activeStock === opt.value)}>
                  {opt.label}
                </button>
              ))}
            </FilterDropdown>

            {/* Active filter chips */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-1.5">
                {activeSearch && (
                  <span className="inline-flex items-center gap-1 text-[11px] bg-primary/10 text-primary px-2.5 py-1 rounded-full font-semibold">
                    "{activeSearch}"
                    <button onClick={() => setFilter("search", "")} className="hover:text-primary/60 transition-colors">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {activeCategory && (
                  <span className="inline-flex items-center gap-1 text-[11px] bg-primary/10 text-primary px-2.5 py-1 rounded-full font-semibold">
                    {activeCategory}
                    <button onClick={() => setFilter("category", "")} className="hover:text-primary/60 transition-colors">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {activeBrand && (
                  <span className="inline-flex items-center gap-1 text-[11px] bg-primary/10 text-primary px-2.5 py-1 rounded-full font-semibold">
                    {activeBrand}
                    <button onClick={() => setFilter("brand", "")} className="hover:text-primary/60 transition-colors">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {activeStock && (
                  <span className="inline-flex items-center gap-1 text-[11px] bg-primary/10 text-primary px-2.5 py-1 rounded-full font-semibold">
                    {stockOptions.find((o) => o.value === activeStock)?.label}
                    <button onClick={() => setFilter("stock", "")} className="hover:text-primary/60 transition-colors">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                <button onClick={clearAll} className="text-[11px] text-muted-foreground hover:text-foreground underline underline-offset-2 transition-colors">
                  Clear all
                </button>
              </div>
            )}
          </div>

          {/* Mobile: filter icon button */}
          <button
            onClick={() => setShowMobileFilters(true)}
            className="sm:hidden flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-md border border-foreground/10 hover:bg-muted transition-colors"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
            {hasActiveFilters && (
              <span className="w-4 h-4 rounded-full bg-primary text-white text-[9px] font-bold flex items-center justify-center">
                {[activeCategory, activeBrand, activeStock].filter(Boolean).length}
              </span>
            )}
          </button>

          {/* Mobile active chips */}
          {hasActiveFilters && (
            <div className="sm:hidden flex flex-wrap items-center gap-1.5 w-full">
              {activeCategory && (
                <span className="inline-flex items-center gap-1 text-[11px] bg-primary/10 text-primary px-2.5 py-1 rounded-full font-semibold">
                  {activeCategory} <button onClick={() => setFilter("category", "")}><X className="h-3 w-3" /></button>
                </span>
              )}
              {activeBrand && (
                <span className="inline-flex items-center gap-1 text-[11px] bg-primary/10 text-primary px-2.5 py-1 rounded-full font-semibold">
                  {activeBrand} <button onClick={() => setFilter("brand", "")}><X className="h-3 w-3" /></button>
                </span>
              )}
              {activeStock && (
                <span className="inline-flex items-center gap-1 text-[11px] bg-primary/10 text-primary px-2.5 py-1 rounded-full font-semibold">
                  {stockOptions.find((o) => o.value === activeStock)?.label}
                  <button onClick={() => setFilter("stock", "")}><X className="h-3 w-3" /></button>
                </span>
              )}
            </div>
          )}

          {/* Sort — always right-aligned */}
          <select
            value={activeSort}
            onChange={(e) => setFilter("sort", e.target.value)}
            className="ml-auto text-xs border border-foreground/10 rounded-md px-3 py-2 bg-background text-foreground"
          >
            <option value="popularity">Popularity</option>
            <option value="price-asc">Price: Low → High</option>
            <option value="price-desc">Price: High → Low</option>
            <option value="newest">Newest</option>
          </select>
        </div>

        {/* Mobile filter panel */}
        {showMobileFilters && <MobileFilterPanel />}

        {/* Product grid — full width, no sidebar */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <p className="text-sm">No products match your filters.</p>
            <button onClick={clearAll} className="text-primary text-xs mt-2 hover:underline">
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
