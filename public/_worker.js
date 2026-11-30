/*
 * Cloudflare Pages worker: splits visitors to the homepage between its two variants.
 *
 * A request for / is answered with a temporary redirect to /a/ or /b/, chosen at random, so
 * Google Analytics sees each variant under its own address (config/homeVariants.ts). The query
 * string is kept, so campaign tags survive. No cookie is set: a returning visitor is assigned
 * afresh and may see the other variant.
 *
 * _routes.json sends only / here; every other address is served as a plain static file.
 * Both variants name / as their canonical address, which with a 302 is the arrangement Google
 * asks for when testing two versions of a page.
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/' || (request.method !== 'GET' && request.method !== 'HEAD')) {
      return env.ASSETS.fetch(request);
    }

    url.pathname = Math.random() < 0.5 ? '/a/' : '/b/';
    return new Response(null, {
      status: 302,
      headers: { Location: url.toString(), 'Cache-Control': 'no-store' },
    });
  },
};
