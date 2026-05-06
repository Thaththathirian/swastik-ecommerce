/**
 * Central runtime config.
 * Set VITE_API_BASE_DEV / VITE_API_BASE_PROD in .env.
 * Vite automatically sets import.meta.env.DEV = true during `vite dev`
 * and import.meta.env.PROD = true during `vite build`.
 */
const raw: string = import.meta.env.DEV
  ? import.meta.env.VITE_API_BASE_DEV
  : import.meta.env.VITE_API_BASE_PROD;

export const API_BASE: string = raw?.replace(/\/$/, "") ?? "/api";
