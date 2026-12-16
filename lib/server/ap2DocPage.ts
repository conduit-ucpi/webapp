import { NextApiRequest, NextApiResponse } from 'next';

const BRAND_SLUG = /^[a-z0-9-]{2,32}$/;

/**
 * One of ap2service's documentation pages, fetched and handed back as it is: the Swagger page
 * (`/settle/doc`) or ReDoc (`/settle/doc/redoc`). Used by pages/api/ap2/settle/doc.ts and
 * pages/api/ap2/settle/doc/redoc.ts, so the two pass on exactly the same things.
 *
 * The language and the partner brand are ap2service's to render; only values it could know are
 * passed on (a brand id is a slug, as whitelabelservice accepts them).
 */
/** What may be passed on to a documentation page: the language, and a brand that is a slug. */
export function docQuery(req: NextApiRequest): URLSearchParams {
  const params = new URLSearchParams();
  if (req.query.lang === 'es' || req.query.lang === 'en') params.set('lang', req.query.lang);
  if (typeof req.query.b === 'string' && BRAND_SLUG.test(req.query.b)) params.set('b', req.query.b);
  return params;
}

export async function serveDocPage(req: NextApiRequest, res: NextApiResponse, page: '/settle/doc' | '/settle/doc/redoc') {
  const upstream = process.env.AP2_SERVICE_URL;
  if (!upstream) {
    return res.status(503).json({ error: 'AP2_SERVICE_URL is not configured' });
  }

  const query = docQuery(req).toString();
  const path = query ? `${page}?${query}` : page;

  try {
    const response = await fetch(`${upstream}${path}`);
    const html = await response.text();
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(response.status).send(html);
  } catch (error) {
    // Named, because "the docs are down" and "the docs are misconfigured" are different
    // problems and the person reading this is trying to integrate, not to debug us.
    return res.status(502).json({
      error: `Could not reach the settlement service for its documentation: ${
        error instanceof Error ? error.message : String(error)
      }`
    });
  }
}
