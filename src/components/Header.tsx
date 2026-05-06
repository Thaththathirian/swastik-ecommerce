import { useRef, useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingCart, Menu, X, Search, ChevronRight, ImageOff } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { categories, products } from "@/data/products";
import { formatPrice } from "@/lib/utils";
import { useImageError } from "@/hooks/useImageError";

/* ── Product mini-card inside the mega menu ── */
function MegaMenuProductCard({ product, onClose }: { product: (typeof products)[0]; onClose: () => void }) {
  const { hasError: imgError, onError: onImgError } = useImageError();
  const hasImage = product.media[0]?.url && !imgError;

  return (
    <Link
      to={`/product/${product.id}`}
      onClick={onClose}
      className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/60 transition-colors group"
    >
      {/* Thumbnail */}
      <div className="w-12 h-12 flex-shrink-0 rounded-md overflow-hidden bg-zinc-100 border border-foreground/[0.06] flex items-center justify-center">
        {hasImage ? (
          <img
            src={product.media[0].url}
            alt={product.media[0].alt ?? product.name}
            className="w-full h-full object-cover"
            onError={onImgError}
          />
        ) : (
          <ImageOff className="h-5 w-5 text-muted-foreground/30" />
        )}
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground truncate">
          {product.brand}
        </p>
        <p className="text-xs font-semibold text-foreground leading-snug line-clamp-2 group-hover:text-primary transition-colors">
          {product.name}
        </p>
        <p className="text-xs font-bold text-primary tabular-nums mt-0.5">
          {formatPrice(product.sellingPrice)}
        </p>
      </div>
    </Link>
  );
}

/* ── Single nav item with optional mega menu ── */
function NavItem({
  label,
  to,
  categoryName,
}: {
  label: string;
  to: string;
  categoryName?: string;
}) {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const categoryProducts = categoryName
    ? products.filter((p) => p.category === categoryName && p.isActive).slice(0, 6)
    : [];
  const hasMegaMenu = categoryProducts.length > 0;

  const show = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hide = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 150);
  };
  const close = () => setOpen(false);

  return (
    <div className="relative" onMouseEnter={show} onMouseLeave={hide}>
      <Link
        to={to}
        onClick={close}
        className={`flex items-center gap-0.5 text-[13px] font-semibold uppercase tracking-wider transition-colors py-1 border-b-2 ${
          open
            ? "text-foreground border-primary"
            : "text-muted-foreground hover:text-foreground border-transparent"
        }`}
      >
        {label}
      </Link>

      {/* Mega menu panel */}
      {hasMegaMenu && open && (
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-[1px] z-50 w-[520px] bg-background border border-foreground/[0.10] rounded-xl shadow-xl overflow-hidden">
          {/* Header strip */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-foreground/[0.07] bg-muted/30">
            <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
              {categoryName}
            </span>
            <Link
              to={to}
              onClick={close}
              className="text-[11px] font-semibold text-primary hover:underline flex items-center gap-0.5"
            >
              View all <ChevronRight className="h-3 w-3" />
            </Link>
          </div>

          {/* Product grid */}
          <div className="p-3 grid grid-cols-2 gap-1">
            {categoryProducts.map((p) => (
              <MegaMenuProductCard key={p.id} product={p} onClose={close} />
            ))}
          </div>

          {/* Footer CTA */}
          <div className="border-t border-foreground/[0.07] px-4 py-2.5 bg-muted/20">
            <Link
              to={to}
              onClick={close}
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
            >
              Browse all {categoryName} products
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export function Header() {
  const { totalItems } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  // Focus input when search opens
  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      navigate(`/products?search=${encodeURIComponent(q)}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  const closeSearch = () => {
    setSearchOpen(false);
    setSearchQuery("");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-foreground/[0.08] bg-background">
      <div className="container flex h-14 items-center justify-between gap-4">
        {/* Left: logo + desktop nav */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="lg:hidden p-1"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link to="/" className="text-lg font-bold tracking-display text-foreground">
            INDUSTRIMART
          </Link>

          <nav className="hidden lg:flex items-center gap-6 ml-8">
            <NavItem label="All Products" to="/products" />
            {categories.slice(0, 3).map((cat) => (
              <NavItem
                key={cat.slug}
                label={cat.name}
                to={`/products?category=${encodeURIComponent(cat.name)}`}
                categoryName={cat.name}
              />
            ))}
          </nav>
        </div>

        {/* Right: search + cart */}
        <div className="flex items-center gap-2">
          {/* Search — expands into input on click */}
          <div className="flex items-center">
            {searchOpen ? (
              <form onSubmit={handleSearch} className="flex items-center gap-1">
                <input
                  ref={searchInputRef}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-44 sm:w-56 text-xs px-3 py-1.5 rounded-md border border-foreground/15 bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-all"
                />
                <button type="submit" className="p-1.5 hover:bg-muted rounded-md transition-colors">
                  <Search className="h-4 w-4 text-primary" />
                </button>
                <button type="button" onClick={closeSearch} className="p-1.5 hover:bg-muted rounded-md transition-colors">
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              </form>
            ) : (
              <button onClick={() => setSearchOpen(true)} className="p-2 hover:bg-muted rounded-md transition-colors">
                <Search className="h-4 w-4 text-muted-foreground" />
              </button>
            )}
          </div>
          <Link to="/cart" className="relative p-2 hover:bg-muted rounded-md transition-colors">
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            {totalItems > 0 && (
              <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="lg:hidden border-t border-foreground/[0.08] bg-background">
          <nav className="container py-3 space-y-1">
            <Link
              to="/products"
              onClick={() => setMenuOpen(false)}
              className="block py-2 px-3 text-sm font-semibold text-foreground hover:bg-muted rounded-md"
            >
              All Products
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                to={`/products?category=${encodeURIComponent(cat.name)}`}
                onClick={() => setMenuOpen(false)}
                className="block py-2 px-3 text-sm text-muted-foreground hover:bg-muted rounded-md"
              >
                {cat.icon} {cat.name}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
