/**
 * ERP base URL for API calls (e.g. /ERP/public_html/).
 * Derived from vite's BASE_URL by stripping the React app subfolder.
 * Can be overridden by setting window.ERP_BASE_URL before the app loads.
 */
const viteBase = import.meta.env.BASE_URL; // e.g. /ERP/public_html/swastik-ecommerce/
export const ERP_BASE: string =
  (window as Window & { ERP_BASE_URL?: string }).ERP_BASE_URL ||
  viteBase.replace("swastik-ecommerce/", "");
