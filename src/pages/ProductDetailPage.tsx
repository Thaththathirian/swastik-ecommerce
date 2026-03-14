import { useState, useMemo, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { products } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { useCompare } from "@/context/CompareContext";
import { ProductCard } from "@/components/ProductCard";
import { Variant } from "@/types/product";
import {
  ArrowLeft,
  Check,
  FileText,
  Star,
  Shield,
  Package,
  BadgePercent,
  ChevronRight,
  Minus,
  Plus,
  Store,
  Award,
  Tag,
  Wrench,
  PlayCircle,
  ImageOff,
} from "lucide-react";

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const product = products.find((p) => p.slug === slug);
  const { addItem } = useCart();
  const { addItem: addToCompare, isInCompare } = useCompare();
  const [selectedVariant, setSelectedVariant] = useState<Variant | undefined>(
    product?.variants[0]
  );
  const [activeTab, setActiveTab] = useState<"description" | "specs" | "returns">(
    "description"
  );
  const [mainImage, setMainImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [imgErrors, setImgErrors] = useState<Record<number, boolean>>({});

  // Reset state and scroll to top whenever the product slug changes
  useEffect(() => {
    setSelectedVariant(product?.variants[0]);
    setActiveTab("description");
    setMainImage(0);
    setQuantity(1);
    setImgErrors({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  const currentPrice = selectedVariant?.price ?? product?.sellingPrice ?? 0;
  const currentStock = selectedVariant
    ? selectedVariant.stock
    : (product?.stockQuantity ?? 0);
  const inCompare = product ? isInCompare(product.id) : false;
  const sku = product?.id.replace("prod_", "SW-");
  const savings = (product?.mrp ?? 0) - currentPrice;
  const isLowStock =
    product?.lowStockLimit != null &&
    currentStock > 0 &&
    currentStock <= product.lowStockLimit;

  // Explicit related products first, then fall back to same-category
  const relatedProducts = useMemo(() => {
    if (!product) return [];
    if (product.relatedProductIds?.length) {
      return products.filter((p) => product.relatedProductIds!.includes(p.id)).slice(0, 4);
    }
    return products
      .filter((p) => p.id !== product.id && p.category === product.category)
      .slice(0, 4);
  }, [product]);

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

  const ratingValue = product.rating ?? 4.2;
  const fullStars = Math.floor(ratingValue);
  const hasHalf = ratingValue - fullStars >= 0.5;
  const priceExGst = product.gstPercent
    ? Math.round(currentPrice / (1 + product.gstPercent / 100))
    : null;

  const BuyBox = (
    <div className="border border-foreground/[0.10] rounded-xl p-4 sm:p-5 space-y-4 bg-background shadow-card">
      {/* Price */}
      <div>
        <div className="flex items-baseline gap-1 flex-wrap">
          <span className="text-2xl font-bold tabular-nums">
            ₹{currentPrice.toLocaleString("en-IN")}
          </span>
          <span className="text-base text-muted-foreground font-normal">00</span>
        </div>
        {savings > 0 && (
          <p className="text-xs text-success font-semibold mt-0.5">
            Save ₹{savings.toLocaleString("en-IN")} ({product.discountPercent}% off)
          </p>
        )}
        {priceExGst && product.gstPercent && (
          <p className="text-xs text-muted-foreground mt-0.5">
            ₹{priceExGst.toLocaleString("en-IN")} + {product.gstPercent}% GST
          </p>
        )}
      </div>

      {/* Stock */}
      <div className="border-t border-foreground/[0.07] pt-3">
        {product.stockStatus === "in_stock" ? (
          <>
            <p className="text-success font-bold text-sm flex items-center gap-1.5">
              <Check className="h-4 w-4" /> In stock
            </p>
            {isLowStock ? (
              <p className="text-xs text-accent font-semibold mt-0.5">
                Only {currentStock} left — order soon!
              </p>
            ) : currentStock > 0 ? (
              <p className="text-xs text-muted-foreground mt-0.5">
                {currentStock} units available
              </p>
            ) : null}
          </>
        ) : (
          <p className="text-accent font-bold text-sm">Out of Stock</p>
        )}
      </div>

      {/* Ships from / Sold by */}
      <div className="text-xs space-y-1.5 border-t border-foreground/[0.07] pt-3">
        <div className="flex justify-between items-center gap-4">
          <span className="text-muted-foreground flex items-center gap-1.5 flex-shrink-0">
            <Package className="h-3.5 w-3.5" /> Ships from
          </span>
          <span className="font-semibold text-right">Swastik Industries</span>
        </div>
        <div className="flex justify-between items-center gap-4">
          <span className="text-muted-foreground flex items-center gap-1.5 flex-shrink-0">
            <Store className="h-3.5 w-3.5" /> Sold by
          </span>
          <span className="font-semibold text-primary text-right">{product.brand}</span>
        </div>
        <div className="flex justify-between items-center gap-4">
          <span className="text-muted-foreground flex items-center gap-1.5 flex-shrink-0">
            <Shield className="h-3.5 w-3.5" /> Payment
          </span>
          <span className="font-semibold text-right">Secure transaction</span>
        </div>
      </div>

      {/* Quantity */}
      <div className="border-t border-foreground/[0.07] pt-3">
        <p className="text-xs text-muted-foreground mb-2">Quantity:</p>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setQuantity(Math.max(product.moq ?? 1, quantity - 1))}
            className="w-8 h-8 rounded-md border border-foreground/20 flex items-center justify-center hover:bg-muted transition-colors"
          >
            <Minus className="h-3 w-3" />
          </button>
          <span className="text-sm font-bold tabular-nums w-6 text-center">{quantity}</span>
          <button
            onClick={() => setQuantity(quantity + 1)}
            className="w-8 h-8 rounded-md border border-foreground/20 flex items-center justify-center hover:bg-muted transition-colors"
          >
            <Plus className="h-3 w-3" />
          </button>
          {product.moq && product.moq > 1 && (
            <span className="text-xs text-muted-foreground">Min: {product.moq} units</span>
          )}
        </div>
      </div>

      {/* Action buttons */}
      <div className="space-y-2 border-t border-foreground/[0.07] pt-3">
        <button
          onClick={() => addItem(product, selectedVariant)}
          disabled={product.stockStatus === "out_of_stock"}
          className="w-full bg-amber-400 hover:bg-amber-500 active:bg-amber-600 text-zinc-900 py-3 rounded-full text-sm font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {product.stockStatus === "out_of_stock" ? "Out of Stock" : "Add to Cart"}
        </button>
        <button
          onClick={() => !inCompare && addToCompare(product)}
          className="w-full text-xs text-center py-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          {inCompare ? "✓ Added to Compare" : "+ Add to Compare"}
        </button>
      </div>

      {/* GST note */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground border-t border-foreground/[0.07] pt-3">
        <FileText className="h-3.5 w-3.5 flex-shrink-0 text-primary" />
        GST Invoice provided for all business purchases
      </div>
    </div>
  );

  return (
    <div className="pb-20 lg:pb-0 bg-background">
      <div className="container py-4 lg:py-6">

        {/* Breadcrumb */}
        <nav className="flex items-center gap-1 text-xs text-muted-foreground mb-3 flex-wrap">
          <Link to="/" className="hover:text-primary transition-colors">Home</Link>
          <ChevronRight className="h-3 w-3 flex-shrink-0" />
          <Link to="/products" className="hover:text-primary transition-colors">Products</Link>
          <ChevronRight className="h-3 w-3 flex-shrink-0" />
          <Link
            to={`/products?category=${encodeURIComponent(product.category)}`}
            className="hover:text-primary transition-colors"
          >
            {product.category}
          </Link>
          <ChevronRight className="h-3 w-3 flex-shrink-0" />
          <span className="text-foreground font-medium truncate max-w-[180px] sm:max-w-xs">
            {product.name}
          </span>
        </nav>

        <Link
          to="/products"
          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mb-4 transition-colors"
        >
          <ArrowLeft className="h-3 w-3" /> Back to Products
        </Link>

        {/* 3-column grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[5fr_6fr_4fr] gap-5 lg:gap-8 items-start">

          {/* ═══ Column 1: Image Gallery ═══ */}
          <div className="order-1 space-y-3 lg:sticky lg:top-20 lg:self-start">
            <div className="relative aspect-[4/3] sm:aspect-square overflow-hidden rounded-xl bg-zinc-50 border border-foreground/[0.08]">
              {product.isBestSeller && (
                <span className="absolute top-3 left-3 z-10 bg-amber-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                  Best Seller
                </span>
              )}
              {product.isNewArrival && (
                <span className="absolute top-3 right-3 z-10 bg-primary text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                  New Arrival
                </span>
              )}
              {product.isFeatured && !product.isBestSeller && (
                <span className="absolute top-3 left-3 z-10 bg-violet-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                  Featured
                </span>
              )}
              {product.media[mainImage]?.url && !imgErrors[mainImage] ? (
                <img
                  src={product.media[mainImage].url}
                  alt={product.media[mainImage].alt ?? product.name}
                  className="h-full w-full object-cover"
                  onError={() => setImgErrors((prev) => ({ ...prev, [mainImage]: true }))}
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-3 text-muted-foreground/30 w-full h-full">
                  <ImageOff className="h-16 w-16" />
                  <span className="text-sm font-medium">No Image Available</span>
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {product.media.length > 1 && (
              <div className="flex gap-2 flex-wrap">
                {product.media.map((m, i) => (
                  <button
                    key={m.id}
                    onClick={() => setMainImage(i)}
                    className={`w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                      i === mainImage
                        ? "border-primary shadow-sm"
                        : "border-foreground/10 hover:border-foreground/30"
                    }`}
                  >
                    {m.url && !imgErrors[i] ? (
                      <img
                        src={m.url}
                        alt={m.alt ?? ""}
                        className="h-full w-full object-cover"
                        onError={() => setImgErrors((prev) => ({ ...prev, [i]: true }))}
                      />
                    ) : (
                      <div className="flex items-center justify-center w-full h-full">
                        <ImageOff className="h-5 w-5 text-muted-foreground/30" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Video link */}
            {product.videoUrl && (
              <a
                href={product.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-xs text-primary hover:underline"
              >
                <PlayCircle className="h-4 w-4 flex-shrink-0" />
                Watch product demo video
              </a>
            )}
          </div>

          {/* ═══ Column 3: Buy Box — order-2 mobile, order-3 desktop ═══ */}
          <div className="order-2 lg:order-3 lg:sticky lg:top-20">
            {BuyBox}
          </div>

          {/* ═══ Column 2: Product Info — order-3 mobile, order-2 desktop ═══ */}
          <div className="order-3 lg:order-2 space-y-5">

            {/* Brand + Title */}
            <div>
              <Link
                to={`/products?brand=${encodeURIComponent(product.brand)}`}
                className="text-xs text-primary font-semibold hover:underline"
              >
                Visit the {product.brand} Store
              </Link>
              <h1 className="text-xl sm:text-2xl font-bold leading-snug mt-1 tracking-display">
                {product.name}
              </h1>

              {/* Meta row */}
              <div className="flex flex-wrap gap-x-2 gap-y-1 text-xs text-muted-foreground mt-1.5">
                <span>Brand: <span className="font-semibold text-foreground">{product.brand}</span></span>
                <span className="text-foreground/20">|</span>
                <span>SKU: <span className="font-mono font-semibold text-foreground">{sku}</span></span>
                {product.model && (
                  <>
                    <span className="text-foreground/20">|</span>
                    <span>Model: <span className="font-semibold text-foreground">{product.model}</span></span>
                  </>
                )}
                <span className="text-foreground/20">|</span>
                <span>{product.subCategory}</span>
              </div>

              {/* Short description */}
              {product.shortDescription && (
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                  {product.shortDescription}
                </p>
              )}

              {/* Tags */}
              {product.tags && product.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {product.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-full"
                    >
                      <Tag className="h-2.5 w-2.5" />
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Rating row */}
            <div className="flex flex-wrap items-center gap-2.5 pb-4 border-b border-foreground/[0.08]">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-4 w-4 ${
                      star <= fullStars
                        ? "fill-amber-400 text-amber-400"
                        : star === fullStars + 1 && hasHalf
                        ? "fill-amber-400/50 text-amber-400"
                        : "fill-muted text-muted-foreground/30"
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-bold text-amber-600">{ratingValue}</span>
              <span className="text-xs text-primary hover:underline cursor-pointer">
                {product.reviewCount ?? 64} ratings
              </span>
              {product.isBestSeller && (
                <>
                  <span className="text-foreground/20">|</span>
                  <span className="text-xs text-amber-600 font-semibold flex items-center gap-1">
                    <Award className="h-3.5 w-3.5" /> Best Seller
                  </span>
                </>
              )}
            </div>

            {/* Price block */}
            <div className="space-y-1.5">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="text-xs font-bold text-white bg-success px-2 py-0.5 rounded">
                  -{product.discountPercent}%
                </span>
                <span className="text-3xl font-bold tabular-nums text-foreground">
                  ₹{currentPrice.toLocaleString("en-IN")}
                </span>
                <span className="text-sm font-normal text-muted-foreground">00</span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span>
                  M.R.P.:{" "}
                  <span className="line-through tabular-nums">
                    ₹{product.mrp.toLocaleString("en-IN")}
                  </span>
                </span>
                {savings > 0 && (
                  <span className="text-success font-semibold">
                    You save ₹{savings.toLocaleString("en-IN")}
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Inclusive of all taxes. GST Invoice provided.
                {product.gstPercent && (
                  <span className="ml-1">({product.gstPercent}% GST applicable)</span>
                )}
              </p>
            </div>

            {/* Offers */}
            <div className="space-y-2">
              <p className="text-sm font-bold">Offers</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  {
                    icon: BadgePercent,
                    title: "Bulk Discount",
                    desc: "Extra 5% off on orders above ₹1 Lakh. 3 offers ›",
                  },
                  {
                    icon: FileText,
                    title: "GST Invoice",
                    desc: "Get GST invoice & save up to 18% for business purchases. 1 offer ›",
                  },
                  {
                    icon: Shield,
                    title: "Warranty Offer",
                    desc: "Free 1-year extended service with purchase. 1 offer ›",
                  },
                ].map(({ icon: Icon, title, desc }) => (
                  <div
                    key={title}
                    className="flex gap-2.5 p-3 rounded-lg border border-foreground/[0.08] bg-muted/30 hover:bg-muted/60 transition-colors"
                  >
                    <Icon className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold">{title}</p>
                      <p className="text-xs text-muted-foreground leading-snug mt-0.5">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-y border-foreground/[0.08]">
              {[
                { icon: FileText, label: "GST Invoice" },
                { icon: Shield, label: "2 Yr Warranty" },
                { icon: Package, label: "Secure Pack" },
                { icon: Award, label: "Top Brand" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex flex-col items-center gap-1.5 text-center">
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                    <Icon className="h-4 w-4 text-primary" />
                  </div>
                  <span className="text-[10px] text-muted-foreground leading-tight font-medium">
                    {label}
                  </span>
                </div>
              ))}
            </div>

            {/* Variant selector */}
            {product.variants.length > 0 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">
                  Select {product.variants[0].variantType ?? "Model"} / Capacity
                </p>
                <div className="flex gap-2 flex-wrap">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariant(v)}
                      className={`px-4 py-2.5 rounded-lg text-sm font-semibold border-2 transition-colors ${
                        selectedVariant?.id === v.id
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-foreground/10 text-foreground hover:border-foreground/30 hover:bg-muted/50"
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

            {/* About this item */}
            <div>
              <h3 className="text-sm font-bold mb-3">About this item</h3>
              <ul className="space-y-2">
                {product.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-foreground">
                    <span className="w-1.5 h-1.5 rounded-full bg-foreground mt-[7px] flex-shrink-0" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>

            {/* Key Specifications inline */}
            {product.specifications.length > 0 && (
              <div>
                <h3 className="text-sm font-bold mb-3">Key Specifications</h3>
                <div className="border border-foreground/[0.08] rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <tbody>
                      {product.specifications.slice(0, 5).map((spec, i) => (
                        <tr
                          key={spec.id}
                          className={i % 2 === 0 ? "bg-muted/40" : "bg-background"}
                        >
                          <td className="py-2.5 px-3 sm:px-4 font-medium text-foreground w-[45%]">
                            {spec.key}
                          </td>
                          <td className="py-2.5 px-3 sm:px-4 text-muted-foreground">{spec.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {product.specifications.length > 5 && (
                  <button
                    onClick={() => {
                      setActiveTab("specs");
                      document.getElementById("product-tabs")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="text-xs text-primary hover:underline mt-2 inline-block"
                  >
                    See all {product.specifications.length} specifications ↓
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ═══ Tabs Section ═══ */}
        <section id="product-tabs" className="mt-10 scroll-mt-20">
          <div className="border-b border-foreground/[0.08]">
            <div className="flex overflow-x-auto scrollbar-none">
              {(
                [
                  { key: "description", label: "Description & Highlights" },
                  { key: "specs", label: "Technical Specifications" },
                  { key: "returns", label: "Returns & Policies" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-4 sm:px-5 py-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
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
              <div className="max-w-3xl space-y-6">
                <p className="text-sm text-foreground leading-relaxed">
                  {product.description ??
                    `${product.name} by ${product.brand}. Built for demanding industrial environments with precision engineering and reliability you can count on.`}
                </p>

                {/* Key Highlights */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">
                    Key Highlights
                  </h3>
                  <ul className="space-y-2.5">
                    {product.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-foreground">
                        <Check className="h-4 w-4 text-success flex-shrink-0 mt-0.5" />
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Usage & Applications */}
                {product.usageApplications && product.usageApplications.length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3 flex items-center gap-1.5">
                      <Wrench className="h-3.5 w-3.5" /> Usage & Applications
                    </h3>
                    <ul className="space-y-2">
                      {product.usageApplications.map((app, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-foreground">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary mt-[7px] flex-shrink-0" />
                          {app}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {activeTab === "specs" && (
              <div className="w-full max-w-2xl space-y-4">
                {/* Full specs table */}
                <div className="border border-foreground/[0.08] rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <tbody>
                      {product.specifications.map((spec, i) => (
                        <tr
                          key={spec.id}
                          className={i % 2 === 0 ? "bg-muted/40" : "bg-background"}
                        >
                          <td className="py-3 px-3 sm:px-4 font-medium text-foreground w-2/5">
                            {spec.key}
                          </td>
                          <td className="py-3 px-3 sm:px-4 text-muted-foreground font-mono text-xs">
                            {spec.value}
                          </td>
                        </tr>
                      ))}
                      {/* Dimensions row */}
                      {product.dimensions && (
                        <tr className={product.specifications.length % 2 === 0 ? "bg-muted/40" : "bg-background"}>
                          <td className="py-3 px-3 sm:px-4 font-medium text-foreground w-2/5">
                            Dimensions (L×W×H)
                          </td>
                          <td className="py-3 px-3 sm:px-4 text-muted-foreground font-mono text-xs">
                            {product.dimensions.length} × {product.dimensions.width} × {product.dimensions.height} {product.dimensions.unit}
                          </td>
                        </tr>
                      )}
                      {/* Weight row */}
                      {product.productWeight && (
                        <tr className={(product.specifications.length + (product.dimensions ? 1 : 0)) % 2 === 0 ? "bg-muted/40" : "bg-background"}>
                          <td className="py-3 px-3 sm:px-4 font-medium text-foreground w-2/5">
                            Gross Weight
                          </td>
                          <td className="py-3 px-3 sm:px-4 text-muted-foreground font-mono text-xs">
                            {product.productWeight.value} {product.productWeight.unit}
                          </td>
                        </tr>
                      )}
                      {/* HSN Code row */}
                      {product.hsnCode && (
                        <tr className="bg-muted/20">
                          <td className="py-3 px-3 sm:px-4 font-medium text-foreground w-2/5">
                            HSN Code
                          </td>
                          <td className="py-3 px-3 sm:px-4 text-muted-foreground font-mono text-xs">
                            {product.hsnCode}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === "returns" && (
              <div className="max-w-2xl space-y-2.5 text-sm text-muted-foreground">
                <p>• All orders include GST Invoice and warranty documentation</p>
                <p>• Easy 10-day return policy for manufacturing defects</p>
                <p>• Installation support available on request (chargeable)</p>
              </div>
            )}
          </div>
        </section>

        {/* ═══ Related Products ═══ */}
        {relatedProducts.length > 0 && (
          <section className="mt-8 border-t border-foreground/[0.08] pt-8">
            <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-6">
              Customers Also Viewed
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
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
