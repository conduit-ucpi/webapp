import { NextApiRequest, NextApiResponse } from 'next';
import { methodGuard } from '@/lib/server/serviceProxy';
import { clientAddress, rateLimiter } from '@/lib/server/publicFormLimit';
import { communitiesTarget, signUpGroup } from '@/lib/server/communitiesservice';
import { buildSignup, validateCommunityRequest, type CommunityRequest } from '@/lib/communityRequest';

/**
 * A group admin's signup, from the /communities/join form. communitiesservice gives the group its
 * slug, stores it, and emails the link and the message to pin to the admin. Nobody else is told.
 *
 * ⚠️ THE LINK IS NEVER ANSWERED HERE. Only the admin's inbox gets it: that is the proof they own
 *    the address their group's report is tied to.
 *
 * ⚠️ PUBLIC: no sign-in. This route adds what a public form needs: a rate limit per address, a
 *    honeypot, the form's own checks, and forwarding only the fields the signup takes. How it is
 *    sent: lib/server/communitiesservice.ts.
 */

/** Up to 5 signups per address per hour. */
export const allow = rateLimiter(5, 60 * 60 * 1000);

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!methodGuard(req, res, 'POST')) return;

  const target = communitiesTarget();
  if (!target) {
    return res.status(503).json({ error: 'Groups cannot be signed up from here right now. Try again later.' });
  }

  if (!allow(clientAddress(req))) {
    return res.status(429).json({ error: 'Too many signups from here. Try again in an hour.' });
  }

  const b = req.body ?? {};
  // A person never sees the "website" field, so anything in it was typed by a bot. It is answered
  // as if it worked, so it has no reason to try again, and nothing is signed up.
  if (text(b.website).trim()) return res.status(200).json({});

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

  const result = await signUpGroup(target, buildSignup(request));
  if (!result.ok) return res.status(result.status).json({ error: result.error });
  return res.status(200).json({ emailed: true });
}
