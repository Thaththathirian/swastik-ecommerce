import { useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { products } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { useCompare } from "@/context/CompareContext";
import { ProductCard } from "@/components/ProductCard";
import { Variant } from "@/types/product";
import { ArrowLeft, Check, Truck, FileText } from "lucide-react";

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const product = products.find((p) => p.slug === slug);
  const { addItem } = useCart();
  const { addItem: addToCompare, isInCompare } = useCompare();
  const [selectedVariant, setSelectedVariant] = useState<Variant | undefined>(
    product?.variants[0]
  );
  const [activeTab, setActiveTab] = useState<"description" | "specs" | "shipping">(
    "description"
  );
  const [mainImage, setMainImage] = useState(0);

  const currentPrice = selectedVariant?.price ?? product?.sellingPrice ?? 0;
  const inCompare = product ? isInCompare(product.id) : false;

  const relatedProducts = useMemo(
    () =>
      products
        .filter((p) => p.id !== product?.id && p.category === product?.category)
        .slice(0, 4),
    [product]
  );

  if (!product) {
    return (
      <div className="container py-20 text-center">
        <p className="text-muted-foreground">Product not found.</p>
        <Link to="/products" className="text-primary text-sm mt-4 inline-block">
          ← Back to products
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-20 lg:pb-0">
      <div className="container py-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-muted-foreground mb-6">
          <Link to="/" className="hover:text-foreground">Home</Link>
          <span>/</span>
          <Link to="/products" className="hover:text-foreground">Products</Link>
          <span>/</span>
          <Link
            to={`/products?category=${encodeURIComponent(product.category)}`}
            className="hover:text-foreground"
          >
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-foreground font-medium truncate max-w-[150px]">{product.name}</span>
        </nav>

        <Link
          to="/products"
          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mb-4"
        >
          <ArrowLeft className="h-3 w-3" /> Back
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Images */}
          <div className="lg:col-span-3 space-y-3">
            <div className="aspect-[4/3] overflow-hidden rounded-lg bg-zinc-100 outline outline-1 outline-foreground/5 -outline-offset-1">
              <img
                src={product.media[mainImage]?.url}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            </div>
            {product.media.length > 1 && (
              <div className="flex gap-2">
                {product.media.map((m, i) => (
                  <button
                    key={m.id}
                    onClick={() => setMainImage(i)}
                    className={`w-16 h-16 rounded-md overflow-hidden outline outline-1 -outline-offset-1 transition-colors ${
                      i === mainImage
                        ? "outline-primary"
                        : "outline-foreground/10 hover:outline-foreground/20"
                    }`}
                  >
                    <img src={m.url} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info - sticky */}
          <div className="lg:col-span-2">
            <div className="lg:sticky lg:top-20 space-y-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {product.brand} · SKU: {product.id.replace("prod_", "SW-")}
                </p>
                <h1 className="text-xl font-bold tracking-display mt-1">{product.name}</h1>
              </div>

              <div className="flex items-baseline gap-3">
                <span className="text-2xl font-bold tabular-nums text-primary">
                  ₹{currentPrice.toLocaleString("en-IN")}
                </span>
                {product.mrp !== currentPrice && (
                  <span className="text-sm text-muted-foreground line-through tabular-nums">
                    ₹{product.mrp.toLocaleString("en-IN")}
                  </span>
                )}
                <span className="text-xs font-semibold text-success">
                  Save {product.discountPercent}%
                </span>
              </div>

              <p className="text-xs text-muted-foreground">
                + GST as applicable. GST Invoice provided.
              </p>

              {/* Variants */}
              {product.variants.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
                    Select Model
                  </p>
                  <div className="flex gap-2">
                    {product.variants.map((v) => (
                      <button
                        key={v.id}
                        onClick={() => setSelectedVariant(v)}
                        className={`px-4 py-2 rounded-md text-sm font-semibold border transition-colors industrial-ease ${
                          selectedVariant?.id === v.id
                            ? "border-primary bg-primary/5 text-primary"
                            : "border-foreground/10 text-foreground hover:bg-muted"
                        }`}
                      >
                        {v.name}
                        <span className="block text-[10px] tabular-nums text-muted-foreground mt-0.5">
                          ₹{v.price.toLocaleString("en-IN")}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Stock */}
              {product.stockStatus === "in_stock" ? (
                <div className="flex items-center gap-1.5 text-xs text-success font-semibold">
                  <Check className="h-3.5 w-3.5" /> In Stock
                  {selectedVariant && (
                    <span className="text-muted-foreground font-normal ml-1">
                      ({selectedVariant.stock} units)
                    </span>
                  )}
                </div>
              ) : (
                <div className="text-xs font-semibold text-accent">Out of Stock</div>
              )}

              {/* Actions */}
              <div className="space-y-2">
                <button
                  onClick={() => addItem(product, selectedVariant)}
                  disabled={product.stockStatus === "out_of_stock"}
                  className="w-full bg-foreground text-background py-3 rounded-md text-sm font-bold hover:bg-foreground/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {product.stockStatus === "out_of_stock" ? "OUT OF STOCK" : "ADD TO CART"}
                </button>
                <button className="w-full border border-primary text-primary py-3 rounded-md text-sm font-bold hover:bg-primary/5 transition-colors">
                  ENQUIRE NOW
                </button>
                <button
                  onClick={() => (inCompare ? null : addToCompare(product))}
                  className="w-full text-xs text-muted-foreground hover:text-foreground py-2 transition-colors"
                >
                  {inCompare ? "✓ Added to Compare" : "+ Add to Compare"}
                </button>
              </div>

              {/* Quick info */}
              <div className="border-t border-foreground/[0.08] pt-4 space-y-2">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Truck className="h-3.5 w-3.5" /> Ships in 48 hours
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <FileText className="h-3.5 w-3.5" /> GST Invoice included
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <section className="mt-12">
          <div className="border-b border-foreground/[0.08]">
            <div className="flex gap-0">
              {(
                [
                  { key: "description", label: "Description & Highlights" },
                  { key: "specs", label: "Technical Specifications" },
                  { key: "shipping", label: "Shipping Info" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors ${
                    activeTab === tab.key
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="py-6">
            {activeTab === "description" && (
              <div className="max-w-2xl space-y-4">
                <p className="text-sm text-foreground leading-relaxed">
                  {product.name} by {product.brand}. Built for demanding industrial environments
                  with precision engineering and reliability you can count on.
                </p>
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-3">
                    Key Highlights
                  </h3>
                  <ul className="space-y-2">
                    {product.highlights.map((h, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-2 text-sm text-foreground"
                      >
                        <Check className="h-3.5 w-3.5 text-success flex-shrink-0" /> {h}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeTab === "specs" && (
              <div className="max-w-lg">
                <table className="w-full text-sm">
                  <tbody>
                    {product.specifications.map((spec, i) => (
                      <tr
                        key={spec.id}
                        className={i % 2 === 0 ? "bg-muted" : "bg-background"}
                      >
                        <td className="py-2.5 px-3 font-medium text-foreground">{spec.key}</td>
                        <td className="py-2.5 px-3 font-mono text-muted-foreground text-right">
                          {spec.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === "shipping" && (
              <div className="max-w-2xl space-y-3 text-sm text-muted-foreground">
                <p>• Standard delivery: 3–5 business days (Pan-India)</p>
                <p>• Express delivery: 48 hours (Metro cities)</p>
                <p>• Free shipping on orders above ₹10,000</p>
                <p>• All orders include GST Invoice and warranty documentation</p>
              </div>
            )}
          </div>
        </section>

        {/* Related */}
        {relatedProducts.length > 0 && (
          <section className="mt-8 border-t border-foreground/[0.08] pt-8">
            <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-6">
              Customers Also Viewed
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
