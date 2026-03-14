import { Link } from "react-router-dom";
import { ShoppingCart, Menu, X, Search } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useState } from "react";
import { categories } from "@/data/products";

export function Header() {
  const { totalItems } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-foreground/[0.08] bg-background">
      <div className="container flex h-14 items-center justify-between gap-4">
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
            <Link
              to="/products"
              className="text-[13px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
            >
              All Products
            </Link>
            {categories.slice(0, 3).map((cat) => (
              <Link
                key={cat.slug}
                to={`/products?category=${encodeURIComponent(cat.name)}`}
                className="text-[13px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/products" className="p-2 hover:bg-muted rounded-md transition-colors">
            <Search className="h-4 w-4 text-muted-foreground" />
          </Link>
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
