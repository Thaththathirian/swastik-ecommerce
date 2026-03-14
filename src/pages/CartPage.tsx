import { useCart } from "@/context/CartContext";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, ArrowLeft, ShoppingCart } from "lucide-react";

const GST_RATE = 0.18;

export default function CartPage() {
  const { items, removeItem, updateQuantity, totalPrice, clearCart } = useCart();
  const gstAmount = Math.round(totalPrice * GST_RATE);
  const grandTotal = totalPrice + gstAmount;

  if (items.length === 0) {
    return (
      <div className="container py-20 text-center">
        <ShoppingCart className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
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
      <div className="container py-6">
        <Link
          to="/products"
          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mb-4"
        >
          <ArrowLeft className="h-3 w-3" /> Continue Shopping
        </Link>

        <h1 className="text-xl font-bold tracking-display mb-6">
          Shopping Cart ({items.length} item{items.length !== 1 ? "s" : ""})
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cart items */}
          <div className="lg:col-span-2 space-y-3">
            {/* Table header - desktop */}
            <div className="hidden md:grid grid-cols-12 gap-4 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground border-b border-foreground/[0.08]">
              <div className="col-span-6">Product</div>
              <div className="col-span-2 text-center">Price</div>
              <div className="col-span-2 text-center">Qty</div>
              <div className="col-span-2 text-right">Total</div>
            </div>

            {items.map((item) => {
              const unitPrice = item.variant?.price ?? item.product.sellingPrice;
              const lineTotal = unitPrice * item.quantity;
              const lineGst = Math.round(lineTotal * GST_RATE);

              return (
                <div
                  key={`${item.product.id}-${item.variant?.id || "default"}`}
                  className="shadow-card rounded-lg bg-card p-4"
                >
                  <div className="md:grid md:grid-cols-12 md:gap-4 md:items-center flex flex-col gap-3">
                    {/* Product info */}
                    <div className="md:col-span-6 flex gap-3">
                      <Link to={`/product/${item.product.slug}`}>
                        <img
                          src={item.product.media[0]?.url}
                          alt={item.product.name}
                          className="w-16 h-16 md:w-20 md:h-20 object-cover rounded-md bg-zinc-100 flex-shrink-0"
                        />
                      </Link>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                          {item.product.brand} · SKU: {item.product.id.replace("prod_", "SW-")}
                        </p>
                        <Link to={`/product/${item.product.slug}`}>
                          <h3 className="text-sm font-semibold text-foreground hover:text-primary transition-colors line-clamp-1">
                            {item.product.name}
                          </h3>
                        </Link>
                        {item.variant && (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Model: {item.variant.name}
                          </p>
                        )}
                        <button
                          onClick={() => removeItem(item.product.id)}
                          className="mt-1 inline-flex items-center gap-1 text-[10px] text-muted-foreground hover:text-destructive transition-colors"
                        >
                          <Trash2 className="h-3 w-3" /> Remove
                        </button>
                      </div>
                    </div>

                    {/* Unit price */}
                    <div className="md:col-span-2 md:text-center">
                      <span className="md:hidden text-[10px] font-bold uppercase tracking-widest text-muted-foreground mr-2">Price:</span>
                      <span className="text-sm tabular-nums font-semibold">
                        ₹{unitPrice.toLocaleString("en-IN")}
                      </span>
                    </div>

                    {/* Quantity */}
                    <div className="md:col-span-2 flex md:justify-center items-center gap-2">
                      <span className="md:hidden text-[10px] font-bold uppercase tracking-widest text-muted-foreground mr-2">Qty:</span>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                        className="h-7 w-7 border border-foreground/10 rounded flex items-center justify-center hover:bg-muted transition-colors"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="text-sm font-bold tabular-nums w-6 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        className="h-7 w-7 border border-foreground/10 rounded flex items-center justify-center hover:bg-muted transition-colors"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    {/* Line total */}
                    <div className="md:col-span-2 md:text-right">
                      <span className="md:hidden text-[10px] font-bold uppercase tracking-widest text-muted-foreground mr-2">Total:</span>
                      <span className="text-sm font-bold tabular-nums text-primary">
                        ₹{lineTotal.toLocaleString("en-IN")}
                      </span>
                      <p className="text-[10px] text-muted-foreground tabular-nums">
                        + ₹{lineGst.toLocaleString("en-IN")} GST
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary - sticky */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-20 shadow-card rounded-lg bg-card p-5 space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Order Summary
              </h2>

              {/* Item breakdown */}
              <div className="space-y-2 border-b border-foreground/[0.08] pb-4">
                {items.map((item) => {
                  const unitPrice = item.variant?.price ?? item.product.sellingPrice;
                  return (
                    <div
                      key={`${item.product.id}-${item.variant?.id || "summary"}`}
                      className="flex justify-between text-xs"
                    >
                      <span className="text-muted-foreground truncate max-w-[140px]">
                        {item.product.name} ×{item.quantity}
                      </span>
                      <span className="tabular-nums font-medium">
                        ₹{(unitPrice * item.quantity).toLocaleString("en-IN")}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Totals */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-semibold tabular-nums">
                    ₹{totalPrice.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">GST (18%)</span>
                  <span className="font-semibold tabular-nums">
                    ₹{gstAmount.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-semibold text-success text-xs">
                    {totalPrice >= 10000 ? "FREE" : "₹500"}
                  </span>
                </div>
              </div>

              <div className="border-t border-foreground/[0.08] pt-3 flex justify-between">
                <span className="text-sm font-bold">Grand Total</span>
                <span className="text-lg font-bold tabular-nums text-primary">
                  ₹{(grandTotal + (totalPrice < 10000 ? 500 : 0)).toLocaleString("en-IN")}
                </span>
              </div>

              <p className="text-[10px] text-muted-foreground">
                GST Invoice will be provided with your order.
                {totalPrice < 10000 && " Free shipping on orders above ₹10,000."}
              </p>

              <button className="w-full bg-primary text-primary-foreground py-3 rounded-md text-sm font-bold hover:bg-primary/90 transition-colors">
                PROCEED TO CHECKOUT
              </button>
              <button
                onClick={clearCart}
                className="w-full text-[11px] text-muted-foreground hover:text-foreground py-1 transition-colors"
              >
                Clear Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
