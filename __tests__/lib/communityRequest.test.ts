/**
 * @jest-environment node
 */
import { EMPTY_COMMUNITY_REQUEST, buildCommunityPayload, validateCommunityRequest, type CommunityRequest } from '@/lib/communityRequest';

const GOOD: CommunityRequest = {
  ...EMPTY_COMMUNITY_REQUEST,
  groupName: ' Base OTC Traders ',
  platform: 'telegram',
  groupLink: 't.me/baseotc',
  contactEmail: ' admin@group.example ',
};

describe('validateCommunityRequest', () => {
  it('finds nothing wrong with a request that has the required fields', () => {
    expect(validateCommunityRequest(GOOD)).toEqual({});
  });

  it('names every required field that is missing', () => {
    expect(validateCommunityRequest(EMPTY_COMMUNITY_REQUEST)).toEqual({
      groupName: 'required',
      platform: 'required',
      groupLink: 'required',
      contactEmail: 'required',
    });
  });

  it('refuses an email address that is not one', () => {
    expect(validateCommunityRequest({ ...GOOD, contactEmail: 'admin at group' }).contactEmail).toBe('email');
  });

  it('accepts a group link with or without https://, and refuses anything that is not a web address', () => {
    for (const link of ['t.me/baseotc', 'https://t.me/baseotc', 'discord.gg/abc123', 'https://discord.com/invite/abc']) {
      expect(validateCommunityRequest({ ...GOOD, groupLink: link }).groupLink).toBeUndefined();
    }
    for (const link of ['javascript:alert(1)', 'http//t.me', 'baseotc', 'ftp://t.me/x']) {
      expect(validateCommunityRequest({ ...GOOD, groupLink: link }).groupLink).toBe('link');
    }
  });

  it('accepts only the three platforms on the form', () => {
    expect(validateCommunityRequest({ ...GOOD, platform: 'whatsapp' as CommunityRequest['platform'] }).platform).toBe('required');
  });

  it('takes a wallet address or an email for the share, and leaves it optional', () => {
    expect(validateCommunityRequest({ ...GOOD, payoutTo: '0x' + 'ab'.repeat(20) }).payoutTo).toBeUndefined();
    expect(validateCommunityRequest({ ...GOOD, payoutTo: 'treasury@group.example' }).payoutTo).toBeUndefined();
    expect(validateCommunityRequest({ ...GOOD, payoutTo: '0x123' }).payoutTo).toBe('payoutTo');
  });

  it('refuses fields longer than a person would type', () => {
    expect(validateCommunityRequest({ ...GOOD, groupName: 'x'.repeat(201) }).groupName).toBe('tooLong');
    expect(validateCommunityRequest({ ...GOOD, trades: 'x'.repeat(1001) }).trades).toBe('tooLong');
  });
});

describe('buildCommunityPayload', () => {
  it('trims, completes the link and sends an optional field left empty as null', () => {
    expect(buildCommunityPayload(GOOD)).toEqual({
      groupName: 'Base OTC Traders',
      platform: 'telegram',
      groupLink: 'https://t.me/baseotc',
      memberCount: null,
      trades: null,
      contactEmail: 'admin@group.example',
      payoutTo: null,
    });
  });
});
