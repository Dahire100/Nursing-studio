const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.trim().replace(/\/+$/, '') || '';

/**
 * Resolves an API path against VITE_API_URL (e.g. Render backend URL when hosted on Vercel),
 * or falls back to relative `/api/...` for local Vite dev proxy and Vercel rewrites.
 */
export function apiUrl(path: string): string {
  if (!API_BASE) return path;
  return `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;
}
