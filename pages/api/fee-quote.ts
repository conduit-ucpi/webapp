import { NextApiRequest, NextApiResponse } from 'next';

import { askService, methodGuard, proxyToService } from '@/lib/server/serviceProxy';
import { logApiFailure } from '@/utils/api-auth';

/**
 * The escrow factory's fee on an amount — its `quoteCreatorFee` view, read by chainservice with
 * an eth_call (no gas).
 *
 * ⚠️ THE ONLY PLACE THE SITE GETS A FEE FROM. The rule is the factory's and nothing here repeats
 *    it: the amount guidance on the forms and the estimators on the landing pages all ask this.
 *    No session needed: it is a public chain fact, asked while someone is still typing.
 *
 * Two ways to ask, one of them per call (token base units, as strings):
 *   - `amount`: the fee on that escrow amount. Answers chainservice's own shape:
 *     `{ success, creatorFee, amountTooSmall, factoryAddress }`; 503 when the chain cannot be read.
 *   - `sellerReceives`: the escrow amount that leaves the seller exactly that much once the fee is
 *     taken, for "who pays the fee?" set to the buyer. Same shape plus `amount`, the escrow amount.
 *     Found by asking the factory for the fee on (sellerReceives + the last fee) until the fee stops
 *     changing: the fee only grows with the amount, so this climbs to the answer in a few asks,
 *     and still nothing here knows the rule.
 */

/** Far more asks than the factory's rule needs; past this the answer is refused, not guessed. */
const MAX_ASKS = 12;

type FactoryFee = { success: boolean; creatorFee: string | null; amountTooSmall: boolean; factoryAddress?: string };

const BASE_UNITS = /^[1-9][0-9]*$/;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!methodGuard(req, res, 'POST')) return;

  const { tokenAddress, amount, sellerReceives } = req.body ?? {};
  if (typeof tokenAddress !== 'string' || !/^0x[0-9a-fA-F]{40}$/.test(tokenAddress)) {
    return res.status(400).json({ error: 'tokenAddress must be a token address' });
  }

  if (sellerReceives !== undefined) {
    if (amount !== undefined) {
      return res.status(400).json({ error: 'Give amount or sellerReceives, not both' });
    }
    if (typeof sellerReceives !== 'string' || !BASE_UNITS.test(sellerReceives)) {
      return res.status(400).json({ error: 'sellerReceives must be a positive whole number of base units, as a string' });
    }
    return amountForSellerReceives(res, tokenAddress, BigInt(sellerReceives));
  }

  if (typeof amount !== 'string' || !BASE_UNITS.test(amount)) {
    return res.status(400).json({ error: 'amount must be a positive whole number of base units, as a string' });
  }

  return proxyToService(req, res, {
    service: 'chain',
    path: '/api/chain/fee-quote',
    method: 'POST',
    body: { tokenAddress, amount },
    requiresAuth: false
  });
}

async function amountForSellerReceives(res: NextApiResponse, tokenAddress: string, receives: bigint) {
  try {
    let fee = BigInt(0);
    for (let ask = 0; ask < MAX_ASKS; ask++) {
      const amount = receives + fee;
      const answer = await askService('chain', '/api/chain/fee-quote', { tokenAddress, amount: amount.toString() });
      const quote = answer.body as FactoryFee;
      if (answer.status !== 200 || !quote?.success) return res.status(answer.status === 200 ? 502 : answer.status).json(answer.body);
      if (quote.amountTooSmall || quote.creatorFee === null) return res.status(200).json({ ...quote, amount: null });
      const next = BigInt(quote.creatorFee);
      if (next === fee) return res.status(200).json({ ...quote, amount: amount.toString() });
      fee = next;
    }
    console.error(`fee-quote: no settled amount for sellerReceives ${receives} after ${MAX_ASKS} asks`);
    return res.status(502).json({ success: false, error: 'The fee did not settle' });
  } catch (error) {
    logApiFailure('fee-quote sellerReceives failed:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
}
