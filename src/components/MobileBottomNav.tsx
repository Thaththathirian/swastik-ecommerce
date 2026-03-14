import { Link } from "react-router-dom";
import { Home, Grid3X3, ShoppingCart } from "lucide-react";
import { useCart } from "@/context/CartContext";

export function MobileBottomNav() {
  const { totalItems } = useCart();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-background border-t border-foreground/[0.08] lg:hidden">
      <div className="flex items-center justify-around h-14">
        <Link to="/" className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors">
          <Home className="h-5 w-5" />
          <span className="text-[10px] font-medium">Home</span>
        </Link>
        <Link to="/products" className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors">
          <Grid3X3 className="h-5 w-5" />
          <span className="text-[10px] font-medium">Products</span>
        </Link>
        <Link to="/cart" className="relative flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors">
          <ShoppingCart className="h-5 w-5" />
          {totalItems > 0 && (
            <span className="absolute -top-1 right-0 h-4 w-4 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
              {totalItems}
            </span>
          )}
          <span className="text-[10px] font-medium">Cart</span>
        </Link>
      </div>
    </nav>
  );
}
