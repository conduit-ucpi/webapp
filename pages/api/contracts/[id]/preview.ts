import { NextApiRequest, NextApiResponse } from 'next';
import { methodGuard } from '@/lib/server/serviceProxy';
import { clientAddress, rateLimiter } from '@/lib/server/publicFormLimit';
import { previewFromBody } from '@/lib/requestPreview';

/**
 * A payment request's details for a buyer who has not signed in yet: what /contract-pay shows
 * above the sign-in choices.
 *
 * ⚠️ PUBLIC, BY THE OWNER'S DECISION (16 Dec 2026), AND ONLY FOR UNCLAIMED REQUESTS. Which requests
 *    answer is contractservice's to decide (GET /api/contracts/{id}/preview: no buyer wallet, no
 *    buyer email; see docs/handoffs/contractservice-request-preview.md). This route adds what a
 *    public read needs: a per-address limit, a small allow-list of fields, and the seller's and
 *    Third Voter's emails partly hidden again in case they ever arrive whole.
 *
 * ⚠️ EVERY "NO" IS THE SAME 404. Claimed, paid, expired, unknown, or contractservice not having the
 *    endpoint yet: the page treats them all as "no preview" and shows today's screens, and a caller
 *    cannot tell one from another.
 */

/** 60 reads per address per hour: a buyer opens one link; working through ids needs many. */
export const allow = rateLimiter(60, 60 * 60 * 1000);

const NOT_FOUND = { error: 'Not found' };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!methodGuard(req, res, 'GET')) return;
  res.setHeader('Cache-Control', 'no-store');

  const { id } = req.query;
  if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(id)) return res.status(404).json(NOT_FOUND);
  if (!allow(clientAddress(req))) {
    return res.status(429).json({ error: 'Too many requests from here. Try again in an hour.' });
  }

  const base = process.env.CONTRACT_SERVICE_URL;
  if (!base) return res.status(404).json(NOT_FOUND);

  try {
    const response = await fetch(`${base.replace(/\/$/, '')}/api/contracts/${encodeURIComponent(id)}/preview`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return res.status(404).json(NOT_FOUND);
    const preview = previewFromBody(await response.json().catch(() => null));
    // Only the request asked for: an answer about another id is not this one's preview.
    if (!preview || preview.id !== id) return res.status(404).json(NOT_FOUND);
    return res.status(200).json(preview);
  } catch {
    return res.status(404).json(NOT_FOUND);
  }
}
