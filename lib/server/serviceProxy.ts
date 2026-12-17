import { NextApiRequest, NextApiResponse } from 'next';
import { extractAuthToken, requireAuth, logApiFailure } from '@/utils/api-auth';

/**
 * Forward an authenticated API call to one of the backend services.
 *
 * The marketplace and arbiter surfaces added a dozen routes that differ only in service, path
 * and method (MARKETPLACE_OPENSPEC §15.6e), and every one of them has the same obligations:
 * carry the user's token so the service can scope the answer to them, never leak the API key to
 * the browser, and pass the service's own status through rather than flattening it. Writing that
 * out per route is how one of them quietly ends up without the key, or swallowing a 503 as a 500.
 *
 * ⚠️ The split this preserves matters: you SEND transactions via chainservice (or your own
 *    wallet, funded by it) and you READ marketplace state from contractservice. The UI never
 *    reads the chain for marketplace data, and never asks chainservice for an offer book.
 */
type Service = 'chain' | 'contract' | 'user' | 'ap2' | 'dispute' | 'communities';

interface ProxyOptions {
  /** Which backend answers this — chainservice does things, contractservice serves reads. */
  service: Service;
  /** Path on that service, including the leading slash. */
  path: string;
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  /** Forwarded verbatim as the request body; omit for GETs and DELETEs. */
  body?: unknown;
  /**
   * Defaults to true. Set false only for a route that is genuinely public — the
   * email verification confirm link is opened from a mailbox, in a browser that
   * has no session and never had one.
   */
  requiresAuth?: boolean;
  /**
   * The status to answer with, given the service's. Defaults to passing it through, which is
   * almost always right; a route overrides it only to change what the browser does next (e.g. a
   * 401 that makes authenticatedFetch sign the user in again).
   */
  statusFor?: (status: number, body: unknown) => number;
}

function baseUrlFor(service: Service): string | undefined {
  switch (service) {
    case 'chain':
      return process.env.CHAIN_SERVICE_URL;
    case 'contract':
      return process.env.CONTRACT_SERVICE_URL;
    case 'user':
      return process.env.USER_SERVICE_URL;
    case 'ap2':
      return process.env.AP2_SERVICE_URL;
    // The arbiter service's admin API. Internal only: the browser reaches it through these
    // routes, never directly, and the service itself insists on an admin identity.
    case 'dispute':
      return process.env.DISPUTE_SERVICE_URL;
    // Stabledrop for Communities: group signups and each group's report.
    case 'communities':
      return process.env.COMMUNITIES_SERVICE_URL;
  }
}

/**
 * The public host this request reached us on, as `X-Forwarded-Host` / `X-Forwarded-Proto`, for
 * ap2service to build links a caller can follow (its 401s point at the API reference's section on
 * access codes, its spec names the API host the reader used).
 *
 * ⚠️ ap2service ONLY. userservice refuses any service lookup that carries a forwarded header —
 *    that is how it tells a proxied call from a direct one — so these must never reach it.
 *
 * Caddy passes the original Host through and sets X-Forwarded-Proto; when a further proxy in front
 * set X-Forwarded-Host, that one is the public host and wins.
 */
export function publicOriginHeaders(req: NextApiRequest): Record<string, string> {
  const first = (value: string | string[] | undefined) =>
    (Array.isArray(value) ? value[0] : value)?.split(',')[0]?.trim() || '';
  const host = first(req.headers['x-forwarded-host']) || first(req.headers.host);
  if (!host) return {};
  return { 'X-Forwarded-Host': host, 'X-Forwarded-Proto': first(req.headers['x-forwarded-proto']) || 'http' };
}

export async function proxyToService(
  req: NextApiRequest,
  res: NextApiResponse,
  options: ProxyOptions
): Promise<void> {
  const method = options.method || 'GET';
  const baseUrl = baseUrlFor(options.service);

  if (!baseUrl) {
    console.error(`${options.service} service URL is not configured`);
    return void res.status(500).json({ error: 'Service not configured' });
  }

  if (pathEscapes(options.path)) {
    console.warn(`Refused a proxied path that would resolve elsewhere on ${options.service}service`);
    return void res.status(400).json({ error: 'Invalid request path' });
  }

  try {
    const authToken = options.requiresAuth === false ? extractAuthToken(req) : requireAuth(req);

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Cookie': req.headers.cookie || ''
    };

    // A public route may still carry a session — forward it when there is one, so
    // the service can attribute the call, but never demand it.
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }

    // Server-side only: the key authenticates this app to the service and must never be
    // reachable from the browser.
    if (process.env.X_API_KEY) {
      headers['X-API-Key'] = process.env.X_API_KEY;
    }

    if (options.service === 'ap2') {
      Object.assign(headers, publicOriginHeaders(req));
    }

    const response = await fetch(`${baseUrl}${options.path}`, {
      method,
      headers,
      body: method === 'GET' || method === 'DELETE' ? undefined : JSON.stringify(options.body ?? {})
    });

    const text = await response.text();

    // Pass the service's status through untouched. A 503 from the marketplace endpoints is
    // meaningful — it is the correct state for an environment where the venue is not deployed
    // (§15.6e) — and collapsing it into a 500 would read as a fault instead.
    if (!text) {
      return void res.status(response.status).end();
    }

    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      body = { error: text.substring(0, 500) };
    }
    res.status(options.statusFor ? options.statusFor(response.status, body) : response.status).json(body);
  } catch (error) {
    logApiFailure(`Proxy to ${options.service}service ${options.path} failed:`, error);
    if (error instanceof Error && error.message === 'Authentication required') {
      res.status(401).json({ error: 'Authentication required' });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

/**
 * One service-to-service POST whose answer the route uses itself rather than passing on: the
 * service's status and parsed body. Carries the X-API-Key and nothing of the caller's.
 * Throws when the service is not configured or cannot be reached.
 */
export async function askService(
  service: Service,
  path: string,
  body: unknown
): Promise<{ status: number; body: any }> {
  const baseUrl = baseUrlFor(service);
  if (!baseUrl) throw new Error(`${service} service URL is not configured`);
  if (pathEscapes(path)) throw new Error(`Refused a path that would resolve elsewhere on ${service}service`);
  const headers: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (process.env.X_API_KEY) headers['X-API-Key'] = process.env.X_API_KEY;
  const response = await fetch(`${baseUrl}${path}`, { method: 'POST', headers, body: JSON.stringify(body) });
  const text = await response.text();
  let parsed: unknown = {};
  try {
    parsed = text ? JSON.parse(text) : {};
  } catch {
    parsed = { error: text.substring(0, 500) };
  }
  return { status: response.status, body: parsed };
}

/** Reject anything but the one method a route supports. */
export function methodGuard(req: NextApiRequest, res: NextApiResponse, allowed: 'GET' | 'POST' | 'PATCH' | 'DELETE'): boolean {
  if (req.method !== allowed) {
    res.status(405).json({ error: 'Method not allowed' });
    return false;
  }
  return true;
}

/**
 * True when a caller-supplied value is safe to drop into an upstream URL as ONE path segment.
 *
 * ⚠️ Every id and address we route on is letters, digits, `-` and `_` (Mongo ids, UUIDs,
 *    `mcp-…` ids, 0x addresses). Anything else is not an id, it is an attempt to steer the
 *    request: on 2026-11-16 a "seller address" of `../../contracts#` turned the reserves route
 *    into GET /api/contracts on contractservice, with our service key attached. Next decodes
 *    `%2F`, `%23` and `%3F` before a handler sees the value, and fetch() then resolves the dots
 *    and drops everything after the `#`.
 */
export function isPathSegment(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(value);
}

/**
 * True when a finished upstream path would be rewritten by URL parsing into a different one: a
 * `.` or `..` segment (however encoded), a backslash, or a `#` that cuts the rest off. The last
 * line of defence for a route that built its path from something isPathSegment never saw.
 */
export function pathEscapes(path: string): boolean {
  const queryAt = path.indexOf('?');
  const pathPart = queryAt === -1 ? path : path.slice(0, queryAt);
  if (path.includes('#') || pathPart.includes('\\')) return true;
  return pathPart.split('/').some(segment => {
    const plain = segment.replace(/%2e/gi, '.');
    return plain === '.' || plain === '..';
  });
}

/** Read a single dynamic route segment, rejecting arrays, blanks and anything that is not an id. */
export function routeParam(req: NextApiRequest, name: string): string | null {
  const value = req.query[name];
  return isPathSegment(value) ? value : null;
}
