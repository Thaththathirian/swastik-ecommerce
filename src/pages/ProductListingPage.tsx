import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { ProductCard } from "@/components/ProductCard";
import { products, categories, brands } from "@/data/products";
import { SlidersHorizontal, X } from "lucide-react";

type SortOption = "price-asc" | "price-desc" | "newest" | "popularity";

export default function ProductListingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);

  const activeCategory = searchParams.get("category") || "";
  const activeBrand = searchParams.get("brand") || "";
  const activeStock = searchParams.get("stock") || "";
  const activeSort = (searchParams.get("sort") || "popularity") as SortOption;

  const setFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    setSearchParams(params);
  };

  const filteredProducts = useMemo(() => {
    let result = [...products];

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

  const FilterSidebar = () => (
    <aside className="space-y-6">
      <div>
        <h3 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-3">
          Category
        </h3>
        <div className="space-y-1">
          <button
            onClick={() => setFilter("category", "")}
            className={`block w-full text-left text-sm py-1.5 px-2 rounded ${
              !activeCategory ? "bg-primary/10 text-primary font-semibold" : "text-foreground hover:bg-muted"
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => setFilter("category", cat.name)}
              className={`block w-full text-left text-sm py-1.5 px-2 rounded ${
                activeCategory === cat.name
                  ? "bg-primary/10 text-primary font-semibold"
                  : "text-foreground hover:bg-muted"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-3">
          Brand
        </h3>
        <div className="space-y-1">
          <button
            onClick={() => setFilter("brand", "")}
            className={`block w-full text-left text-sm py-1.5 px-2 rounded ${
              !activeBrand ? "bg-primary/10 text-primary font-semibold" : "text-foreground hover:bg-muted"
            }`}
          >
            All Brands
          </button>
          {brands.map((brand) => (
            <button
              key={brand}
              onClick={() => setFilter("brand", brand)}
              className={`block w-full text-left text-sm py-1.5 px-2 rounded ${
                activeBrand === brand
                  ? "bg-primary/10 text-primary font-semibold"
                  : "text-foreground hover:bg-muted"
              }`}
            >
              {brand}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-3">
          Stock Status
        </h3>
        <div className="space-y-1">
          {[
            { value: "", label: "All" },
            { value: "in_stock", label: "In Stock" },
            { value: "out_of_stock", label: "Out of Stock" },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => setFilter("stock", opt.value)}
              className={`block w-full text-left text-sm py-1.5 px-2 rounded ${
                activeStock === opt.value
                  ? "bg-primary/10 text-primary font-semibold"
                  : "text-foreground hover:bg-muted"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );

  return (
    <div className="pb-20 lg:pb-0">
      <div className="container py-6">
        {/* Header row */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold tracking-display">
              {activeCategory || "All Products"}
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              {filteredProducts.length} product{filteredProducts.length !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={activeSort}
              onChange={(e) => setFilter("sort", e.target.value)}
              className="text-xs border border-foreground/10 rounded-md px-3 py-2 bg-background text-foreground"
            >
              <option value="popularity">Popularity</option>
              <option value="price-asc">Price: Low → High</option>
              <option value="price-desc">Price: High → Low</option>
              <option value="newest">Newest</option>
            </select>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden p-2 border border-foreground/10 rounded-md"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Desktop sidebar */}
          <div className="hidden lg:block w-48 flex-shrink-0">
            <FilterSidebar />
          </div>

          {/* Mobile filter overlay */}
          {showFilters && (
            <div className="fixed inset-0 z-50 bg-background p-6 lg:hidden overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-sm font-bold">Filters</h2>
                <button onClick={() => setShowFilters(false)}>
                  <X className="h-5 w-5" />
                </button>
              </div>
              <FilterSidebar />
              <button
                onClick={() => setShowFilters(false)}
                className="mt-8 w-full bg-foreground text-background py-3 rounded-md text-sm font-bold"
              >
                Apply Filters
              </button>
            </div>
          )}

          {/* Grid */}
          <div className="flex-1">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground">
                <p className="text-sm">No products match your filters.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
