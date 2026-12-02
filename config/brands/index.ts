import { BrandConfig, BrandRegistry } from '@conduit-ucpi/whitelabel-sdk';
import snapshot from './snapshot.json';

/**
 * Brands are edited in the white-label service (../whitelabelservice), not here.
 * Our own brand is the `stabledrop` record there, in the same format as every
 * partner's.
 *
 * snapshot.json is a copy of those records bundled into the build, for two
 * reasons: the first paint needs no request, and the site keeps its branding if
 * the service is down. BrandProvider (with `remote`) fetches the live record on
 * top of it, so a stale snapshot shows an old brand for one request, not a
 * wrong one.
 *
 * Refresh it after changing a brand in the service:
 *
 *     WHITELABEL_URL=https://api.stabledrop.me WHITELABEL_ADMIN_KEY=… node scripts/brands/pull.mjs
 *
 * and push an edited snapshot back with scripts/brands/push.mjs.
 *
 * With `remote`, an id that is not here is still fetched, so a partner added
 * since the last build works without one. An id the service does not know
 * resolves to the default, so a forged `?b=` cannot produce a half-branded page.
 */
export const BRANDS: BrandRegistry = Object.fromEntries(
  Object.entries(snapshot.brands).map(([id, entry]) => [id, entry.config as BrandConfig])
);

export const DEFAULT_BRAND_ID = 'stabledrop';

/**
 * Our own domains, each worn as its own brand record. A domain matches itself
 * and its subdomains (`test.conduit-ucpi.com` → `conduit-ucpi`); anything
 * unlisted, localhost included, is the default. A partner link (`?b=`) opened
 * on any of them is still the partner's page.
 *
 * These records are ordinary brands in the white-label service. They started
 * as copies of `stabledrop` with their own names, so a change to our look has
 * to be made to each.
 */
export const HOST_BRANDS: Record<string, string> = {
  'stabledrop.me': 'stabledrop',
  'conduit-ucpi.com': 'conduit-ucpi',
  'instantescrow.nz': 'instantescrow',
  'usdcbay.com': 'usdcbay',
};
