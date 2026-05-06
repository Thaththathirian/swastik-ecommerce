import { useMemo } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { products } from "@/data/products";
import { ArrowLeft } from "lucide-react";
import { formatPrice, stockLabel } from "@/lib/utils";

export default function ComparePage() {
  const [searchParams] = useSearchParams();
  const ids = searchParams.get("ids")?.split(",") || [];

  const compareProducts = useMemo(
    () => products.filter((p) => ids.includes(p.id)),
    [ids]
  );

  if (compareProducts.length === 0) {
    return (
      <div className="container py-20 text-center">
        <p className="text-sm text-muted-foreground mb-4">No products to compare.</p>
        <Link to="/products" className="text-sm text-primary font-semibold">
          ← Browse Products
        </Link>
      </div>
    );
  }

  // Gather all unique spec keys
  const allSpecKeys = [
    ...new Set(compareProducts.flatMap((p) => p.specifications.map((s) => s.key))),
  ];

  return (
    <div className="pb-20 lg:pb-0">
      <div className="container py-6">
        <Link
          to="/products"
          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mb-4"
        >
          <ArrowLeft className="h-3 w-3" /> Back to Products
        </Link>

        <h1 className="text-xl font-bold tracking-display mb-6">Compare Products</h1>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-sm">
            <thead>
              <tr>
                <th className="text-left p-3 text-[11px] font-bold uppercase tracking-widest text-muted-foreground border-b border-foreground/[0.08] w-36"></th>
                {compareProducts.map((p) => (
                  <th key={p.id} className="p-3 border-b border-foreground/[0.08]">
                    <img
                      src={p.media[0]?.url}
                      alt={p.name}
                      className="w-24 h-24 object-cover rounded-md bg-zinc-100 mx-auto mb-2"
                    />
                    <p className="text-xs font-semibold text-foreground">{p.name}</p>
                    <p className="text-[10px] text-muted-foreground">{p.brand}</p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="bg-muted">
                <td className="p-3 font-medium">Price</td>
                {compareProducts.map((p) => (
                  <td key={p.id} className="p-3 text-center font-mono font-bold text-primary tabular-nums">
                    {formatPrice(p.sellingPrice)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 font-medium">Status</td>
                {compareProducts.map((p) => (
                  <td key={p.id} className={`p-3 text-center text-xs font-semibold ${p.stockStatus === "in_stock" ? "text-success" : "text-accent"}`}>
                    {stockLabel(p.stockStatus)}
                  </td>
                ))}
              </tr>
              {allSpecKeys.map((key, i) => (
                <tr key={key} className={i % 2 === 0 ? "bg-muted" : ""}>
                  <td className="p-3 font-medium">{key}</td>
                  {compareProducts.map((p) => {
                    const spec = p.specifications.find((s) => s.key === key);
                    return (
                      <td key={p.id} className="p-3 text-center font-mono text-muted-foreground">
                        {spec?.value || "—"}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
