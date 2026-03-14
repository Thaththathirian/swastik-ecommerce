import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { products, categories } from "@/data/products";
import { ProductCard } from "@/components/ProductCard";

const transition = { duration: 0.2, ease: [0.2, 0, 0, 1] };

export default function HomePage() {
  const bestSellers = products.filter((p) => p.isBestSeller);
  const newArrivals = products.filter((p) => p.isNewArrival);

  return (
    <div className="pb-20 lg:pb-0">
      {/* Hero */}
      <section className="bg-zinc-900 text-zinc-50">
        <div className="container py-16 md:py-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.2, 0, 0, 1] as [number, number, number, number] }}
            className="max-w-2xl"
          >
            <p className="text-[11px] font-bold uppercase tracking-widest text-primary mb-4">
              Industrial Grade Equipment
            </p>
            <h1 className="text-3xl md:text-5xl font-bold tracking-display leading-tight">
              Precision Equipment for Industrial Scale.
            </h1>
            <p className="mt-4 text-sm md:text-base text-zinc-400 max-w-lg">
              Ships in 48 hours. GST Invoice provided with every order.
              Trusted by 2,000+ procurement teams across India.
            </p>
            <div className="mt-8 flex gap-3">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-md text-sm font-bold hover:bg-primary/90 transition-colors"
              >
                Browse Catalog <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/products?category=Heavy+Machinery"
                className="inline-flex items-center gap-2 border border-zinc-700 text-zinc-300 px-6 py-3 rounded-md text-sm font-semibold hover:bg-zinc-800 transition-colors"
              >
                Heavy Machinery
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="border-b border-foreground/[0.08]">
        <div className="container py-10">
          <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-6">
            Shop by Category
          </h2>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                to={`/products?category=${encodeURIComponent(cat.name)}`}
                className="flex flex-col items-center gap-2 p-4 rounded-lg hover:bg-muted transition-colors group"
              >
                <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center text-2xl group-hover:bg-primary/10 transition-colors">
                  {cat.icon}
                </div>
                <span className="text-[11px] font-semibold text-center text-foreground">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="border-b border-foreground/[0.08]">
        <div className="container py-10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Best Sellers
            </h2>
            <Link
              to="/products?sort=popularity"
              className="text-xs font-semibold text-primary hover:underline"
            >
              View All →
            </Link>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 -mx-1 px-1 scrollbar-hide">
            {bestSellers.map((product) => (
              <div key={product.id} className="min-w-[220px] max-w-[260px] flex-shrink-0">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section>
        <div className="container py-10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              New Arrivals
            </h2>
            <Link
              to="/products?sort=newest"
              className="text-xs font-semibold text-primary hover:underline"
            >
              View All →
            </Link>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 -mx-1 px-1 scrollbar-hide">
            {newArrivals.map((product) => (
              <div key={product.id} className="min-w-[220px] max-w-[260px] flex-shrink-0">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer strip */}
      <footer className="border-t border-foreground/[0.08] bg-muted">
        <div className="container py-6 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>© 2026 IndustriMart. All rights reserved.</span>
          <span>GST Invoice • 48hr Shipping • Pan-India Service</span>
        </div>
      </footer>
    </div>
  );
}
