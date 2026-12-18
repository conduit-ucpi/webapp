import { useEffect } from 'react';
import { API_BASE } from '@/lib/apiFetch';
import { quickCheckoutOnApi } from '../../lib/shopifyQuickCheckoutForward';

/**
 * The address the Shopify button opens, on the site.
 *
 * ⚠️ THIS ADDRESS IS IN EVERY MERCHANT'S THEME. public/shopify-checkout.js opens
 *    {the host it was loaded from}/shopify/quick-checkout, and the Liquid snippet on the install
 *    page names it outright. When the site became a static export the route that does the work
 *    moved to the API host (pages/api/shopify/quick-checkout.ts) and nothing was left here, so
 *    every button opened a 404 from September to December 2026. This page forwards the browser
 *    there. It decides nothing: the shop, the price and the redirect are the API route's.
 */
export default function ShopifyQuickCheckout() {
  useEffect(() => {
    window.location.replace(quickCheckoutOnApi(API_BASE, window.location.search));
  }, []);
  return null;
}
