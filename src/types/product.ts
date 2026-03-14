export interface MediaItem {
  id: string;
  url: string;
  type: "image" | "video";
  isMain: boolean;
  alt?: string;
}

export interface Specification {
  id: string;
  key: string;
  value: string;
}

export interface Variant {
  id: string;
  name: string;
  price: number;
  stock: number;
  variantType?: string; // e.g. "Capacity", "Model", "Color"
}

export interface ProductDimensions {
  length: number;
  width: number;
  height: number;
  unit: "cm" | "mm" | "m" | "in";
}

export interface ProductSEO {
  title: string;
  description: string;
  keywords: string[];
}

export interface Product {
  // ── Basic Info ──
  id: string;
  name: string;
  slug: string;
  brand: string;
  category: string;
  subCategory: string;
  model?: string;
  tags?: string[];

  // ── Descriptions ──
  shortDescription?: string;
  description?: string;
  highlights: string[];
  usageApplications?: string[];

  // ── Media ──
  media: MediaItem[];
  videoUrl?: string;

  // ── Pricing ──
  mrp: number;
  sellingPrice: number;
  discountPercent: number;
  gstPercent?: number;

  // ── Inventory ──
  stockStatus: "in_stock" | "out_of_stock";
  stockQuantity?: number;
  lowStockLimit?: number;
  moq?: number;

  // ── Variants ──
  variants: Variant[];

  // ── Specifications ──
  specifications: Specification[];
  hsnCode?: string;
  dimensions?: ProductDimensions;
  productWeight?: { value: number; unit: "kg" | "g" | "ton" };

  // ── Related & Comparison ──
  relatedProductIds?: string[];
  compareFields?: string[];

  // ── SEO ──
  seo?: ProductSEO;

  // ── Status Flags ──
  isActive: boolean;
  isFeatured?: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;

  // ── Social Proof ──
  rating?: number;
  reviewCount?: number;
}

export interface CartItem {
  product: Product;
  variant?: Variant;
  quantity: number;
}
