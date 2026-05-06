import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Product } from "@/types/product";
import { useCompare } from "@/context/CompareContext";
import { useCart } from "@/context/CartContext";
import { ShoppingCart, ImageOff, Minus, Plus } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useImageError } from "@/hooks/useImageError";

const transition = { duration: 0.2, ease: [0.2, 0, 0, 1] as [number, number, number, number] };

export function ProductCard({ product }: { product: Product }) {
  const { addItem: addToCompare, removeItem: removeFromCompare, isInCompare } = useCompare();
  const { addItem, updateQuantity, items } = useCart();
  const inCompare = isInCompare(product.id);
  const cartItem = items.find((i) => i.product.id === product.id);
  const isOutOfStock = product.stockStatus === "out_of_stock";
  const { hasError: imgError, onError: onImgError } = useImageError();
  const hasImage = product.media[0]?.url && !imgError;

  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={transition}
      className="group relative bg-card p-3 shadow-card rounded-lg hover:shadow-card-hover industrial-ease flex flex-col"
    >
      {/* Compare toggle - small text link */}
      <button
        onClick={() => (inCompare ? removeFromCompare(product.id) : addToCompare(product))}
        className={`absolute top-4 right-4 z-10 text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded transition-colors ${
          inCompare
            ? "bg-primary/10 text-primary"
            : "bg-background/80 text-muted-foreground hover:text-foreground backdrop-blur-sm"
        }`}
      >
        {inCompare ? "✓ Compare" : "+ Compare"}
      </button>

      <Link to={`/product/${product.id}`}>
        <div className="aspect-square overflow-hidden rounded-md bg-zinc-100 outline outline-1 outline-foreground/5 -outline-offset-1 flex items-center justify-center">
          {hasImage ? (
            <img
              src={product.media[0].url}
              alt={product.media[0].alt ?? product.name}
              className="h-full w-full object-cover"
              loading="lazy"
              onError={onImgError}
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground/40 w-full h-full">
              <ImageOff className="h-10 w-10" />
              <span className="text-[10px] font-medium">No Image</span>
            </div>
          )}
        </div>
      </Link>

      {isOutOfStock && (
        <span className="absolute top-5 left-5 bg-accent text-accent-foreground text-[10px] font-bold uppercase px-2 py-0.5 rounded">
          Out of Stock
        </span>
      )}

      <div className="mt-3 space-y-1 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          {product.brand}
        </p>
        <Link to={`/product/${product.id}`}>
          <h3 className="text-sm font-semibold leading-tight text-foreground line-clamp-2 h-10 hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-baseline gap-2 pt-2">
          <span className="text-base font-bold tabular-nums text-primary">
            {formatPrice(product.sellingPrice)}
          </span>
          <span className="text-xs text-muted-foreground line-through tabular-nums">
            {formatPrice(product.mrp)}
          </span>
          <span className="text-[10px] font-bold text-success">
            -{product.discountPercent}%
          </span>
        </div>
      </div>

      {/* Add to Cart */}
      <div className="mt-4">
        {cartItem ? (
          <div className="flex items-center gap-2">
            {/* View Cart button */}
            <Link
              to="/cart"
              className="flex-1 flex items-center justify-center gap-1.5 bg-success/10 text-success border border-success/25 py-2 rounded-md text-[11px] font-bold hover:bg-success/20 transition-colors"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              View Cart
            </Link>

            {/* Qty controls button */}
            <div className="flex items-center border border-foreground/15 rounded-md overflow-hidden">
              <button
                onClick={() => updateQuantity(product.id, cartItem.quantity - 1)}
                className="w-8 h-[34px] flex items-center justify-center hover:bg-muted transition-colors"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="text-xs font-bold tabular-nums text-foreground w-6 text-center border-x border-foreground/15">
                {cartItem.quantity}
              </span>
              <button
                onClick={() => updateQuantity(product.id, cartItem.quantity + 1)}
                className="w-8 h-[34px] flex items-center justify-center hover:bg-muted transition-colors"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => !isOutOfStock && addItem(product)}
            disabled={isOutOfStock}
            className="w-full flex items-center justify-center gap-1.5 bg-foreground text-background py-2 rounded-md text-[11px] font-bold hover:bg-foreground/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ShoppingCart className="h-3 w-3" />
            {isOutOfStock ? "OUT OF STOCK" : "ADD TO CART"}
          </button>
        )}
      </div>
    </motion.article>
  );
}
