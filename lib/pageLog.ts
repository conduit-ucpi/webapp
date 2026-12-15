/**
 * One log line per request that reaches the static site on Cloudflare Pages, for Grafana Loki.
 *
 * The site is served by Cloudflare, so its page loads never reach the box or its caddy logs.
 * functions/_middleware.ts runs in front of it, serves the page as usual, then hands the line
 * built here to Loki in the background. Pure, so it is tested here and not on Cloudflare.
 *
 * The whole query string is logged (decided 15 Dec 2026): what it carries on this site (payment
 * links, the email-verification token after use, Privy's one-time sign-in code, a shop's return
 * URL) is worth nothing to anyone reading the logs, and it shows which links people open.
 *
 * ⚠️ WHAT IS NEVER LOGGED: cookies, and the full IP address (masked like the services mask
 *    wallet addresses: enough to tell visitors apart within a network, not to name one).
 */

/** The Grafana Cloud Loki push endpoint for our stack (same stack the box ships to). */
export const DEFAULT_LOKI_PUSH_URL = 'https://logs-prod-035.grafana.net/loki/api/v1/push';

/** Loki labels for these lines. Query with {container="cloudflare-pages"} | json. */
export const PAGE_LOG_LABELS = { container: 'cloudflare-pages', env: 'production' } as const;

/**
 * Files that are not page loads. _routes.json keeps most of them away from the middleware
 * (no invocation, nothing counted against the free quota); this catches whatever it misses.
 * robots.txt, sitemap.xml and llms.txt are logged on purpose: they show which crawlers come.
 */
const ASSET = /\.(?:js|mjs|css|map|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|eot|mp4|webm|mov|json|webmanifest)$/i;

export function shouldLog(method: string, pathname: string): boolean {
  if (method === 'OPTIONS') return false;
  if (pathname.startsWith('/_next/')) return false;
  return !ASSET.test(pathname);
}

/** 203.0.113.42 → 203.0.x.x; 2001:db8:85a3:8d3:… → 2001:db8:85a3::x. Anything else → null. */
export function maskIp(ip: string | null | undefined): string | null {
  if (!ip) return null;
  const v4 = ip.match(/^(\d{1,3})\.(\d{1,3})\.\d{1,3}\.\d{1,3}$/);
  if (v4) return `${v4[1]}.${v4[2]}.x.x`;
  if (ip.includes(':')) {
    const groups = ip.split('::')[0].split(':').filter(Boolean).slice(0, 3);
    return groups.length ? `${groups.join(':')}::x` : null;
  }
  return null;
}

/** A referrer without its query string or fragment: another site's ids are not ours to keep. */
function bareReferrer(referrer: string | null): string | null {
  if (!referrer) return null;
  try {
    const url = new URL(referrer);
    return `${url.origin}${url.pathname}`;
  } catch {
    return null;
  }
}

/** What Cloudflare tells a function about the visitor (request.cf), the parts used here. */
export interface CfInfo {
  country?: string;
  city?: string;
  asn?: number;
  asOrganization?: string;
  colo?: string;
}

export interface PageRequest {
  method: string;
  url: string;
  headers: { get(name: string): string | null };
  cf?: CfInfo;
}

export function pageLogEntry(request: PageRequest, status: number, durationMs: number) {
  const url = new URL(request.url);
  const header = (name: string) => request.headers.get(name);
  const query = url.search.slice(1, 2001);
  return {
    method: request.method,
    host: url.host,
    path: url.pathname,
    ...(query ? { query } : {}),
    status,
    duration_ms: durationMs,
    ip: maskIp(header('cf-connecting-ip')),
    country: request.cf?.country ?? header('cf-ipcountry'),
    city: request.cf?.city ?? null,
    asn: request.cf?.asn ?? null,
    as_org: request.cf?.asOrganization ?? null,
    colo: request.cf?.colo ?? null,
    referrer: bareReferrer(header('referer')),
    user_agent: (header('user-agent') ?? '').slice(0, 300) || null,
    lang: header('accept-language')?.split(',')[0]?.trim() || null,
    fetch_dest: header('sec-fetch-dest'),
    ray: header('cf-ray'),
  };
}

/** The body for POST /loki/api/v1/push: one stream, one line, timestamp in nanoseconds. */
export function lokiPushBody(entry: object, nowMs: number) {
  return {
    streams: [{ stream: PAGE_LOG_LABELS, values: [[`${nowMs}000000`, JSON.stringify(entry)]] }],
  };
}
