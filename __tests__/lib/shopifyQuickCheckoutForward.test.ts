/**
 * The button opens /shopify/quick-checkout on the site (the host its script came from). That is
 * the static site, which answered 404 from September to December 2026: the route that prices the
 * order is on the API host. The page forwards there with the query it was given.
 */
import { quickCheckoutOnApi } from '@/lib/shopifyQuickCheckoutForward';

it('forwards to the API host with the same query', () => {
  expect(quickCheckoutOnApi('https://api.site.example', '?shop=a.myshopify.com&variant_id=111&quantity=2')).toBe(
    'https://api.site.example/api/shopify/quick-checkout?shop=a.myshopify.com&variant_id=111&quantity=2'
  );
});

it('stays on this host where one server is both site and API', () => {
  expect(quickCheckoutOnApi('', '?shop=a.myshopify.com')).toBe('/api/shopify/quick-checkout?shop=a.myshopify.com');
});
