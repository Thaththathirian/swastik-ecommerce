export interface MediaItem {
  url: string;
  type: "image" | "video";
  isMain?: boolean;
  alt?: string;
  /** @deprecated kept for static-data compatibility */
  id?: string;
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

// ─────────────────────────────────────────────────────────────────────────────
// API response types — shape returned by /api/product_view/{id|slug}
// ─────────────────────────────────────────────────────────────────────────────

export interface ApiProductMedia {
  url: string;
  type: "image" | "video";
}

export interface ApiProductSEO {
  title: string;
  description: string;
  keywords: string | null;
}

export interface ApiProductShipping {
  length: number | null;
  width: number | null;
  height: number | null;
  unit: string;
  weight: number | null;
  weight_unit: string;
  estimated_delivery: string | null;
}

export interface ApiSpecification {
  label: string;
  value: string;
}

export interface ApiFeatureSection {
  title: string;
  items: string[];
}

export interface ApiVariant {
  name: string;
  options: string[];
  /** legacy flat shape from DB */
  type?: string;
  price?: number;
  stock?: number;
}

export interface ApiSupplier {
  id: number;
  name: string;
  [key: string]: unknown;
}

export interface ApiSubRack {
  id: number;
  name: string;
}

export interface ApiProduct {
  // Core
  id: number;
  code: string | null;
  name: string;
  description: string | null;
  short_description: string | null;
  image_url: string | null;
  video_url: string | null;
  sku: string | null;
  slug: string;
  hsn_sac_code: string | null;

  // Pricing
  purchase_price: number | null;
  dealer_billing_price: number | null;
  wholesale_price: number | null;
  mpo: string | null;

  // Tax & Units
  tax_master_id: number | null;
  tax_value: string | null;
  selling_unit: string | null;
  selling_unit_name: string | null;
  purchase_unit: string | null;
  purchase_unit_name: string | null;

  // Category / Classification
  product_category_id: number | null;
  category_name: string | null;
  product_group_id: number | null;
  group_name: string | null;
  product_model_id: number | null;
  model_name: string | null;
  product_brand_id: number | null;
  brand_name: string | null;

  // Stock
  stock: number;
  min_stock: number;
  max_stock: number | null;
  opening_stock: null;

  // Rack / Bin Location
  primary_rack_number_id: number | null;
  primary_rack_name: string | null;
  sub_rack_number_id: number | null;
  sub_rack_name: string | null;
  bin_number_id: number | null;
  bin_name: string | null;

  // Flags
  include_gst: number;
  is_component: number;
  is_default: number;
  is_active: number;

  // Sales Commission
  sales_commission_type: string | null;
  sales_commission_value: string | null;

  // Warranty
  warranty_terms: string | null;

  // SEO
  seo: ApiProductSEO;

  // Shipping
  shipping: ApiProductShipping;

  // Rich Content
  highlights: string[];
  usage_applications: string[];
  specifications: ApiSpecification[];
  feature_sections: ApiFeatureSection[];
  variants: ApiVariant[];

  // Media
  media: ApiProductMedia[];

  // Status Flags
  is_featured: number;
  is_best_seller: number;
  is_new_arrival: number;

  // Metadata
  created_by: number | null;
  updated_by: number | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface ApiProductResponse {
  success: true;
  product: ApiProduct;
  selected_suppliers: ApiSupplier[];
  selected_collections: number[];
  selected_bins: number[];
  sub_racks: ApiSubRack[];
}

export interface ApiProductErrorResponse {
  success: false;
  message: string;
}
