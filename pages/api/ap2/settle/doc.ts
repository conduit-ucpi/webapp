import { NextApiRequest, NextApiResponse } from 'next';

import { methodGuard } from '@/lib/server/serviceProxy';
import { docQuery, serveDocPage } from '@/lib/server/ap2DocPage';

/**
 * The browsable API reference for the escrow settlement service.
 *
 * ⚠️ HERE BECAUSE EVERYTHING GOES THROUGH THE API LAYER. A caller integrating against
 *    `/api/ap2/settle` should not have to learn a second hostname to read what it accepts, and
 *    ap2service is not directly reachable from every environment the docs are wanted in.
 *
 * ⚠️ THE SPEC URL IN THE RETURNED HTML IS RELATIVE (`../openapi.json`), which is what makes
 *    this work at all. The browser resolves it against the address bar, so a reader at
 *    `/api/ap2/settle/doc` fetches `/api/ap2/openapi.json` — served by the sibling route. Keep
 *    the two at those depths relative to each other or the page loads an empty shell that
 *    still answers 200.
 *
 * ReDoc has its own address, /api/ap2/settle/doc/redoc (./doc/redoc.ts), one level deeper, as its
 * page's `../../openapi.json` needs. Served from here it loaded nothing, so `?redoc` (in links
 * already out there, ap2service's refusals among them) is redirected to it. The Location is
 * relative, so it holds behind any prefix, and the browser keeps the #section anchor.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!methodGuard(req, res, 'GET')) return;
  if (req.query.redoc !== undefined) {
    const query = docQuery(req).toString();
    return res.redirect(307, query ? `doc/redoc?${query}` : 'doc/redoc');
  }
  return serveDocPage(req, res, '/settle/doc');
}
