import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format a number as Indian Rupee — ₹1,23,456 */
export function formatPrice(value: number): string {
  return `₹${value.toLocaleString("en-IN")}`;
}

/** Human-readable stock label */
export function stockLabel(status: string): "In Stock" | "Out of Stock" {
  return status === "in_stock" ? "In Stock" : "Out of Stock";
}

/** Discount percentage and rupee savings from MRP vs selling price */
export function calcDiscount(
  mrp: number,
  price: number
): { savings: number; pct: number } {
  const savings = mrp - price;
  const pct = mrp > 0 && savings > 0 ? Math.round((savings / mrp) * 100) : 0;
  return { savings: Math.max(0, savings), pct };
}
