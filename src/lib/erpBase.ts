/**
 * ERP base URL for API calls (e.g. /ERP/public_html/).
 * Derived from vite's BASE_URL by stripping the React app subfolder.
 * Can be overridden by setting window.ERP_BASE_URL before the app loads.
 */
const viteBase = import.meta.env.BASE_URL; // e.g. /ERP/public_html/swastik-ecommerce/
export const ERP_BASE: string =
  (window as Window & { ERP_BASE_URL?: string }).ERP_BASE_URL ||
  viteBase.replace("swastik-ecommerce/", "");

/**
 * Navigate to an ERP page.
 * - In iframe: updates the parent PHP page URL (e.g. /ERP/public_html/master/product_item_view)
 * - Standalone: uses React Router navigate (reactPath like "/master/product_item_view")
 */
export function erpNavigate(reactPath: string, navigate: (path: string) => void) {
  if (window.top && window.top !== window) {
    window.top.location.href = ERP_BASE + reactPath.replace(/^\//, "");
  } else {
    navigate(reactPath);
  }
}
