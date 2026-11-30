/*
 * The homepage's address. It used to have two variants, /a and /b, split by a Cloudflare worker
 * (public/_worker.js) so they could be compared; there is one homepage now, served at / itself,
 * and both variants redirect to it. What remains is the one question other code asks.
 */

/** The homepage: the page that carries its own header and footer. */
export function isHomePath(pathname: string): boolean {
  return pathname === '/';
}
