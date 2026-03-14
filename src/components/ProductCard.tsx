import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Product } from "@/types/product";
import { useCompare } from "@/context/CompareContext";

const transition = { duration: 0.2, ease: [0.2, 0, 0, 1] as [number, number, number, number] };

export function ProductCard({ product }: { product: Product }) {
  const { addItem, removeItem, isInCompare } = useCompare();
  const inCompare = isInCompare(product.id);

  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={transition}
      className="group relative bg-card p-3 shadow-card rounded-lg hover:shadow-card-hover industrial-ease"
    >
      <Link to={`/product/${product.slug}`}>
        <div className="aspect-square overflow-hidden rounded-md bg-zinc-100 outline outline-1 outline-foreground/5 -outline-offset-1">
          <img
            src={product.media[0]?.url}
            alt={product.name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>
      </Link>

      {product.stockStatus === "out_of_stock" && (
        <span className="absolute top-5 left-5 bg-accent text-accent-foreground text-[10px] font-bold uppercase px-2 py-0.5 rounded">
          Out of Stock
        </span>
      )}

      <div className="mt-3 space-y-1">
        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          {product.brand}
        </p>
        <Link to={`/product/${product.slug}`}>
          <h3 className="text-sm font-semibold leading-tight text-foreground line-clamp-2 h-10 hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-baseline gap-2 pt-2">
          <span className="text-base font-bold tabular-nums text-primary">
            ₹{product.sellingPrice.toLocaleString("en-IN")}
          </span>
          <span className="text-xs text-muted-foreground line-through tabular-nums">
            ₹{product.mrp.toLocaleString("en-IN")}
          </span>
          <span className="text-[10px] font-bold text-success">
            -{product.discountPercent}%
          </span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          onClick={() => (inCompare ? removeItem(product.id) : addItem(product))}
          className={`text-[11px] font-bold h-8 border rounded transition-colors industrial-ease ${
            inCompare
              ? "border-primary bg-primary/5 text-primary"
              : "border-foreground/10 text-foreground hover:bg-muted"
          }`}
        >
          {inCompare ? "ADDED" : "COMPARE"}
        </button>
        <Link
          to={`/product/${product.slug}`}
          className="text-[11px] font-bold h-8 bg-foreground text-background rounded flex items-center justify-center hover:bg-foreground/90 transition-colors"
        >
          VIEW DETAILS
        </Link>
      </div>
    </motion.article>
  );
}
