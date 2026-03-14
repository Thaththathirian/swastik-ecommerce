import { useCart } from "@/context/CartContext";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, ArrowLeft } from "lucide-react";

export default function CartPage() {
  const { items, removeItem, updateQuantity, totalPrice, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <div className="container py-20 text-center">
        <p className="text-sm text-muted-foreground mb-4">Your cart is empty.</p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-sm text-primary font-semibold"
        >
          <ArrowLeft className="h-3 w-3" /> Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-20 lg:pb-0">
      <div className="container py-6 max-w-3xl">
        <h1 className="text-xl font-bold tracking-display mb-6">Cart ({items.length})</h1>

        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.product.id}
              className="flex gap-4 p-4 shadow-card rounded-lg bg-card"
            >
              <img
                src={item.product.media[0]?.url}
                alt={item.product.name}
                className="w-20 h-20 object-cover rounded-md bg-zinc-100"
              />
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {item.product.brand}
                </p>
                <h3 className="text-sm font-semibold truncate">{item.product.name}</h3>
                {item.variant && (
                  <p className="text-xs text-muted-foreground">Model: {item.variant.name}</p>
                )}
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="h-7 w-7 border border-foreground/10 rounded flex items-center justify-center hover:bg-muted"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="text-sm font-semibold tabular-nums w-6 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      className="h-7 w-7 border border-foreground/10 rounded flex items-center justify-center hover:bg-muted"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => removeItem(item.product.id)}
                      className="ml-2 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <span className="text-sm font-bold tabular-nums text-primary">
                    ₹{((item.variant?.price ?? item.product.sellingPrice) * item.quantity).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 shadow-card rounded-lg bg-card space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-bold tabular-nums">₹{totalPrice.toLocaleString("en-IN")}</span>
          </div>
          <p className="text-xs text-muted-foreground">+ GST as applicable</p>
          <button className="w-full bg-primary text-primary-foreground py-3 rounded-md text-sm font-bold hover:bg-primary/90 transition-colors">
            PROCEED TO CHECKOUT
          </button>
          <button
            onClick={clearCart}
            className="w-full text-xs text-muted-foreground hover:text-foreground py-2"
          >
            Clear Cart
          </button>
        </div>
      </div>
    </div>
  );
}
