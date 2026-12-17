/**
 * A group admin's signup for their group's link, as the /communities/join form collects it.
 *
 * Pure, so the form, the API route and their tests agree on what is required and what is sent.
 * Problems are codes, not sentences: the form words them in the reader's language
 * (config/locales/pages/communitiesJoin.ts) and the route answers in English.
 */

export const PLATFORMS = ['telegram', 'discord', 'other'] as const;
export type Platform = (typeof PLATFORMS)[number];

export interface CommunityRequest {
  groupName: string;
  /** '' until one is chosen. */
  platform: Platform | '';
  /** The group's web address. "t.me/name" is taken as "https://t.me/name". */
  groupLink: string;
  memberCount: string;
  trades: string;
  /** The admin's own address: where the group link is sent. */
  contactEmail: string;
  /** Wallet or email for the group's share. Optional; it can be given later. */
  payoutTo: string;
}

export const EMPTY_COMMUNITY_REQUEST: CommunityRequest = {
  groupName: '',
  platform: '',
  groupLink: '',
  memberCount: '',
  trades: '',
  contactEmail: '',
  payoutTo: '',
};

export type ProblemCode = 'required' | 'email' | 'link' | 'payoutTo' | 'tooLong';
export type CommunityProblems = Partial<Record<keyof CommunityRequest, ProblemCode>>;

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const WALLET = /^0x[0-9a-fA-F]{40}$/;
const WEB_ADDRESS = /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i;

/** The longest each field may be: enough for anything a person would type. */
const MAX: Record<keyof CommunityRequest, number> = {
  groupName: 200,
  platform: 20,
  groupLink: 300,
  memberCount: 50,
  trades: 1000,
  contactEmail: 254,
  payoutTo: 254,
};

/** "t.me/x" and "http://t.me/x" → "https://t.me/x". Anything with another scheme is left as it is, and fails. */
export function completeLink(link: string): string {
  const trimmed = link.trim();
  if (/^http:\/\//i.test(trimmed)) return `https://${trimmed.slice(7)}`;
  if (!trimmed.includes(':')) return `https://${trimmed}`;
  return trimmed;
}

/** Every reason the request cannot be sent yet, by field. Empty when it is ready. */
export function validateCommunityRequest(req: CommunityRequest): CommunityProblems {
  const problems: CommunityProblems = {};
  (Object.keys(MAX) as (keyof CommunityRequest)[]).forEach((key) => {
    if (String(req[key] ?? '').trim().length > MAX[key]) problems[key] = 'tooLong';
  });
  if (!req.groupName.trim()) problems.groupName = 'required';
  if (!(PLATFORMS as readonly string[]).includes(req.platform)) problems.platform = 'required';
  if (!req.groupLink.trim()) problems.groupLink = 'required';
  else if (!problems.groupLink && !WEB_ADDRESS.test(completeLink(req.groupLink))) problems.groupLink = 'link';
  if (!req.contactEmail.trim()) problems.contactEmail = 'required';
  else if (!problems.contactEmail && !EMAIL.test(req.contactEmail.trim())) problems.contactEmail = 'email';
  const payoutTo = req.payoutTo.trim();
  if (payoutTo && !problems.payoutTo && !WALLET.test(payoutTo) && !EMAIL.test(payoutTo)) problems.payoutTo = 'payoutTo';
  return problems;
}

/** What communitiesservice's signup takes (POST /api/communities). Assumes validateCommunityRequest found nothing. */
export function buildSignup(req: CommunityRequest) {
  const optional = (value: string) => value.trim() || null;
  return {
    groupName: req.groupName.trim(),
    platform: req.platform,
    groupLink: completeLink(req.groupLink),
    memberEstimate: optional(req.memberCount),
    trades: optional(req.trades),
    adminEmail: req.contactEmail.trim(),
    payoutTo: optional(req.payoutTo),
  };
}

/** What the form sends this app's /api/community-request. Assumes validateCommunityRequest found nothing. */
export function buildCommunityPayload(req: CommunityRequest) {
  const optional = (value: string) => value.trim() || null;
  return {
    groupName: req.groupName.trim(),
    platform: req.platform,
    groupLink: completeLink(req.groupLink),
    memberCount: optional(req.memberCount),
    trades: optional(req.trades),
    contactEmail: req.contactEmail.trim(),
    payoutTo: optional(req.payoutTo),
  };
}
