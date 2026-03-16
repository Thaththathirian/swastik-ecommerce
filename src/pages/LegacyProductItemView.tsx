import { useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { products } from "@/data/products";

export default function LegacyProductItemView() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const productId =
    searchParams.get("product_id") ||
    searchParams.get("product_id") ||
    searchParams.get("id") ||
    searchParams.get("pid") ||
    undefined;
  const requestSlug = searchParams.get("slug") || undefined;

  const product = useMemo(() => {
    if (requestSlug) {
      return products.find((p) => p.slug === requestSlug);
    }
    if (productId) {
      return products.find((p) => p.id === productId || p.slug === productId);
    }
    return undefined;
  }, [productId, requestSlug]);

  useEffect(() => {
    if (product) {
      navigate("/product/" + product.slug);
    } else if (productId || requestSlug) {
      navigate("/");
    }
  }, [product, productId, requestSlug, navigate]);

  return (
    <div className="container py-20 text-center">
      <p className="text-sm text-muted-foreground">Loading...</p>
    </div>
  );
}
