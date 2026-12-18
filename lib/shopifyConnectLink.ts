import { apiUrl } from '@/lib/apiFetch';

/**
 * Where a browser goes to connect `shop`: the API's /api/shopify/auth.
 *
 * ⚠️ ON THE API, NOT THE SITE. This is a page navigation, not a fetch, so nothing adds the API's
 *    host for it. Written as a bare path it went to the static site, which has no API routes and
 *    showed its home page (2026-12-18).
 */
export const connectShopLink = (shop: string) => apiUrl(`/api/shopify/auth?shop=${encodeURIComponent(shop)}`);
