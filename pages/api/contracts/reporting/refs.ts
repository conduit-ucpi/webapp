import { NextApiRequest, NextApiResponse } from 'next';
import { requireAdmin } from '@/lib/server/requireAdmin';
import { methodGuard, proxyToService } from '@/lib/server/serviceProxy';

/**
 * The admin group link report (Stabledrop for Communities): payments per `ref` per month, from
 * contractservice's /api/contracts/reporting/refs. The caller is checked as an admin here, and
 * again by contractservice, which reads their own forwarded session.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!methodGuard(req, res, 'POST')) return;
  if (!(await requireAdmin(req, res))) return;

  return proxyToService(req, res, {
    service: 'contract',
    path: '/api/contracts/reporting/refs',
    method: 'POST',
    body: req.body,
  });
}
