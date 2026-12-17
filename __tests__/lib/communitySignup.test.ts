/**
 * @jest-environment node
 */
import { EMPTY_COMMUNITY_REQUEST, buildSignup, type CommunityRequest } from '@/lib/communityRequest';

const GOOD: CommunityRequest = {
  ...EMPTY_COMMUNITY_REQUEST,
  groupName: ' Base OTC Traders ',
  platform: 'telegram',
  groupLink: 't.me/baseotc',
  memberCount: ' 2,000 ',
  contactEmail: ' admin@group.example ',
  payoutTo: ' ',
};

it("is what communitiesservice takes: trimmed, the link completed, the admin's email as adminEmail", () => {
  expect(buildSignup(GOOD)).toEqual({
    groupName: 'Base OTC Traders',
    platform: 'telegram',
    groupLink: 'https://t.me/baseotc',
    memberEstimate: '2,000',
    trades: null,
    adminEmail: 'admin@group.example',
    payoutTo: null,
  });
});
