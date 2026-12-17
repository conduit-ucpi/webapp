import { NextApiRequest, NextApiResponse } from 'next';
import { methodGuard, proxyToService } from '@/lib/server/serviceProxy';

/**
 * Stabledrop for Communities: the signed-in person's groups and what has been paid through each
 * group's link. Their own session goes on to communitiesservice, which asks userservice who they
 * are: an admin sees every group, anyone else the groups signed up with their email.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!methodGuard(req, res, 'GET')) return;
  const since = typeof req.query.since === 'string' ? req.query.since : '';
  if (since && !/^\d{4}-\d{2}-\d{2}$/.test(since)) {
    return res.status(400).json({ error: 'since must be a date as YYYY-MM-DD' });
  }
  return proxyToService(req, res, {
    service: 'communities',
    path: `/api/communities/report${since ? `?since=${since}` : ''}`,
  });
}
