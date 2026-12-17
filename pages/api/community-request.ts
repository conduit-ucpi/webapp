import { NextApiRequest, NextApiResponse } from 'next';
import { methodGuard } from '@/lib/server/serviceProxy';
import { clientAddress, rateLimiter } from '@/lib/server/publicFormLimit';
import { emailserviceTarget, sendToEmailservice } from '@/lib/server/emailserviceForm';
import { buildCommunityPayload, validateCommunityRequest, type CommunityRequest } from '@/lib/communityRequest';

/**
 * A group admin's request for their group's link, from the /communities/join form, sent to our
 * inbox through emailservice.
 *
 * ⚠️ PUBLIC: no sign-in. emailservice's /api/email/community-request has no recipient field and
 *    always delivers to our own inbox. This route adds what a public form needs: a rate limit per
 *    address, a honeypot, the form's own checks, and forwarding only the fields that endpoint
 *    takes. How it is sent: lib/server/emailserviceForm.ts.
 */

/** Up to 5 requests per address per hour. */
export const allow = rateLimiter(5, 60 * 60 * 1000);

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!methodGuard(req, res, 'POST')) return;

  const target = emailserviceTarget();
  if (!target) {
    return res.status(503).json({ error: 'Requests cannot be sent from here right now. Email us instead.' });
  }

  if (!allow(clientAddress(req))) {
    return res.status(429).json({ error: 'Too many requests from here. Try again in an hour, or email us.' });
  }

  const b = req.body ?? {};
  // A person never sees the "website" field, so anything in it was typed by a bot. It is told the
  // request went, so it has no reason to try again, and nothing is sent.
  if (text(b.website).trim()) return res.status(200).json({ sent: true });

  const request: CommunityRequest = {
    groupName: text(b.groupName),
    platform: text(b.platform) as CommunityRequest['platform'],
    groupLink: text(b.groupLink),
    memberCount: text(b.memberCount),
    trades: text(b.trades),
    contactEmail: text(b.contactEmail),
    payoutTo: text(b.payoutTo),
  };
  if (Object.keys(validateCommunityRequest(request)).length > 0) {
    return res.status(400).json({ error: 'Give the group name, platform, a link to the group and your email address.' });
  }

  await sendToEmailservice(res, target, '/api/email/community-request', buildCommunityPayload(request));
}
