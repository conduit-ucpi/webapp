import { NextApiRequest, NextApiResponse } from 'next';
import { methodGuard, proxyToService } from '@/lib/server/serviceProxy';

/**
 * Stabledrop for Communities: the caller's own group report, for the MCP tool communities_report
 * (an access code or merchant key) or a signed-in person. ap2service decides who the caller is
 * and answers 401 itself, so this route demands nothing.
 *
 * A PURE PROXY, like /api/ap2/requests. A since that is not a date is refused here.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!methodGuard(req, res, 'GET')) return;

  const raw = Array.isArray(req.query.since) ? req.query.since[0] : req.query.since;
  if (raw !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return res.status(400).json({ error: 'since must be a date, as YYYY-MM-DD' });
  }

  return proxyToService(req, res, {
    service: 'ap2',
    path: `/communities/report${raw ? `?since=${raw}` : ''}`,
    method: 'GET',
    requiresAuth: false
  });
}
