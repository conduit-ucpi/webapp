import { NextApiRequest, NextApiResponse } from 'next';

import { methodGuard } from '@/lib/server/serviceProxy';
import { serveDocPage } from '@/lib/server/ap2DocPage';

/**
 * The API reference in ReDoc, which links each section by its heading (the access code guide
 * is `#section/Get-your-free-access-code`).
 *
 * ⚠️ ITS PATH IS LOAD-BEARING. ap2service's ReDoc page names its spec `../../openapi.json`,
 *    relative to the address bar: from here that is /api/ap2/openapi.json, the spec route. Served
 *    at /api/ap2/settle/doc?redoc it resolved to /api/openapi.json, a 404, and ReDoc drew nothing
 *    but "Something went wrong" (16 Dec 2026).
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!methodGuard(req, res, 'GET')) return;
  return serveDocPage(req, res, '/settle/doc/redoc');
}
