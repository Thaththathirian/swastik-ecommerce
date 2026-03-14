export interface MediaItem {
  id: string;
  url: string;
  type: string;
  isMain: boolean;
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
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  brand: string;
  category: string;
  subCategory: string;
  mrp: number;
  sellingPrice: number;
  discountPercent: number;
  stockStatus: "in_stock" | "out_of_stock";
  isBestSeller: boolean;
  isNewArrival: boolean;
  media: MediaItem[];
  highlights: string[];
  specifications: Specification[];
  variants: Variant[];
}

export interface CartItem {
  product: Product;
  variant?: Variant;
  quantity: number;
}
