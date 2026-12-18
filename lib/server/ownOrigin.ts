import type { NextApiRequest } from 'next';

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/**
 * This API's own public address, as the request reached it, or null when it is not https or the
 * host is not a plain host name.
 *
 * ⚠️ THE API IS NOT THE SITE. The site (NEXT_PUBLIC_APP_URL) is static and has no API routes, so
 *    an address another system must call back on (a webhook, Shopify's OAuth callback) has to be
 *    on the host that is answering this request.
 *
 * Only over https: contractservice refuses any other webhook address, and local development has
 * neither a webhook nor a public callback. A caller who forges the host only misdirects their own
 * webhook or their own OAuth trip (Shopify refuses a callback address the app has not listed).
 */
export function ownOrigin(req: NextApiRequest): string | null {
  const host = one(req.headers['x-forwarded-host']) || req.headers.host;
  const https = one(req.headers['x-forwarded-proto'])?.split(',')[0].trim() === 'https';
  return https && host && /^[a-z0-9.-]+(:\d+)?$/i.test(host) ? `https://${host}` : null;
}
