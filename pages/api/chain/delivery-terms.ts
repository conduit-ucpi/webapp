import { NextApiRequest, NextApiResponse } from 'next';

import { methodGuard, proxyToService } from '@/lib/server/serviceProxy';

/**
 * The payment contract's own limits on delivery mode: the shortest dispute window a payment may
 * have, and how far away its backstop must be when its address is calculated. Read by
 * chainservice from the escrow implementation; nothing on the site states either figure.
 * Answers chainservice's shape, `{ success, minDisputeWindowSeconds, minBackstopSeconds }`, and
 * its 503 when the chain cannot be read. No session: a seller is shown these while filling in
 * the form.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!methodGuard(req, res, 'GET')) return;

  return proxyToService(req, res, {
    service: 'chain',
    path: '/api/chain/delivery-terms',
    method: 'GET',
    requiresAuth: false
  });
}
