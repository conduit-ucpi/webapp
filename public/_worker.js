/*
 * Cloudflare Pages worker: splits visitors to the homepage between its two variants.
 *
 * A request for / is answered with a temporary redirect to /a/ or /b/, chosen at random, so
 * Google Analytics sees each variant under its own address. SHARE_B is the share of visitors
 * sent to /b/: 0 sends everyone to A, 0.5 splits them evenly. It must match
 * HOME_VARIANT_B_SHARE in config/homeVariants.ts, which a test holds it to. The query
 * string is kept, so campaign tags survive. No cookie is set: a returning visitor is assigned
 * afresh and may see the other variant.
 *
 * _routes.json sends only / here; every other address is served as a plain static file.
 * Both variants name / as their canonical address, which with a 302 is the arrangement Google
 * asks for when testing two versions of a page.
 */
const SHARE_B = 0;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/' || (request.method !== 'GET' && request.method !== 'HEAD')) {
      return env.ASSETS.fetch(request);
    }

    url.pathname = Math.random() < SHARE_B ? '/b/' : '/a/';
    return new Response(null, {
      status: 302,
      headers: { Location: url.toString(), 'Cache-Control': 'no-store' },
    });
  },
};
