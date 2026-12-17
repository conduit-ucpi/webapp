/**
 * The communities signup route: public, rate-limited, with a honeypot. It signs the group up with
 * communitiesservice, with this app's communitiesservice key and nothing of the visitor's. The link
 * goes only to the admin's email, so nothing of it is answered here.
 */
import { createMocks } from 'node-mocks-http';
import handler, { allow } from '@/pages/api/community-request';

const fetchMock = jest.fn();
global.fetch = fetchMock as unknown as typeof fetch;

const BODY = {
  groupName: 'Base OTC Traders',
  platform: 'telegram',
  groupLink: 't.me/baseotc',
  memberCount: '2,000',
  trades: 'USDT for bank transfers',
  contactEmail: 'admin@group.example',
  payoutTo: '',
  website: '',
};

const SIGNED_UP = { emailed: true };

let ip = 0;
const call = async (body: unknown, method = 'POST') => {
  ip += 1;
  const { req, res } = createMocks({
    method: method as 'POST',
    body,
    headers: { 'x-forwarded-for': `10.1.0.${ip}`, cookie: 'AUTH-TOKEN=visitor' },
  });
  await handler(req as any, res as any);
  return res;
};

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockResolvedValue({ ok: true, status: 201, text: async () => JSON.stringify(SIGNED_UP) });
  process.env.COMMUNITIES_SERVICE_URL = 'http://communitiesservice:8982';
  process.env.TO_COMMUNITIESSERVICE_API_KEY = 'to-communities-key';
});

it("signs the group up with communitiesservice, with this app's key and nothing of the visitor's", async () => {
  const res = await call(BODY);

  expect(res._getStatusCode()).toBe(200);
  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toBe('http://communitiesservice:8982/api/communities');
  expect(init.method).toBe('POST');
  expect(init.headers).toEqual({ 'Content-Type': 'application/json', 'X-API-Key': 'to-communities-key' });
  expect(JSON.parse(init.body)).toEqual({
    groupName: 'Base OTC Traders',
    platform: 'telegram',
    groupLink: 'https://t.me/baseotc',
    memberEstimate: '2,000',
    trades: 'USDT for bank transfers',
    adminEmail: 'admin@group.example',
    payoutTo: null,
  });
});

it('answers that the link was emailed, and nothing of the link, even if more came back', async () => {
  fetchMock.mockResolvedValue({
    ok: true,
    status: 201,
    text: async () => '{"emailed":true,"slug":"base-otc-traders","link":"https://stabledrop.me/create/?ref=base-otc-traders"}',
  });
  const res = await call(BODY);
  expect(JSON.parse(res._getData())).toEqual({ emailed: true });
});

it('says the link could not be emailed when communitiesservice says so', async () => {
  fetchMock.mockResolvedValue({ ok: false, status: 502, text: async () => '{"message":"could not be emailed"}' });
  const res = await call(BODY);
  expect(res._getStatusCode()).toBe(502);
  expect(JSON.parse(res._getData()).error).toMatch(/could not email/i);
});

it('emails nobody itself: the only call is to communitiesservice', async () => {
  process.env.EMAIL_SERVICE_URL = 'http://emailservice:8979';
  process.env.TO_EMAILSERVICE_API_KEY = 'to-email-key';
  await call(BODY);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(fetchMock.mock.calls[0][0]).not.toContain('emailservice');
});

it('forwards only the fields the signup takes', async () => {
  await call({ ...BODY, to: 'victim@elsewhere.example', slug: 'stabledrop' });
  const sent = JSON.parse(fetchMock.mock.calls[0][1].body);
  expect(sent).not.toHaveProperty('to');
  expect(sent).not.toHaveProperty('slug');
  expect(sent).not.toHaveProperty('website');
});

it('answers a filled-in honeypot as if it were done, and signs nothing up', async () => {
  const res = await call({ ...BODY, website: 'https://spam.example' });
  expect(res._getStatusCode()).toBe(200);
  expect(fetchMock).not.toHaveBeenCalled();
});

it('refuses a request missing a required field before calling anyone', async () => {
  const res = await call({ ...BODY, groupLink: '' });
  expect(res._getStatusCode()).toBe(400);
  expect(fetchMock).not.toHaveBeenCalled();
});

it('refuses anything but POST', async () => {
  expect((await call(BODY, 'GET'))._getStatusCode()).toBe(405);
  expect(fetchMock).not.toHaveBeenCalled();
});

it("passes on communitiesservice's reason when it refuses the signup", async () => {
  fetchMock.mockResolvedValue({ ok: false, status: 400, text: async () => '{"message":"groupLink: an https:// web address is required"}' });
  const res = await call(BODY);
  expect(res._getStatusCode()).toBe(400);
  expect(JSON.parse(res._getData()).error).toBe('groupLink: an https:// web address is required');
});

it('says so when it cannot reach communitiesservice, or is not configured to', async () => {
  fetchMock.mockRejectedValue(new Error('down'));
  expect((await call(BODY))._getStatusCode()).toBe(502);

  fetchMock.mockResolvedValue({ ok: false, status: 500, text: async () => '' });
  expect((await call(BODY))._getStatusCode()).toBe(502);

  delete process.env.TO_COMMUNITIESSERVICE_API_KEY;
  expect((await call(BODY))._getStatusCode()).toBe(503);
});

it('allows five requests an hour from one address', () => {
  const now = 1_000_000;
  for (let i = 0; i < 5; i += 1) expect(allow('203.0.113.7', now + i)).toBe(true);
  expect(allow('203.0.113.7', now + 10)).toBe(false);
  expect(allow('203.0.113.7', now + 60 * 60 * 1000 + 10)).toBe(true);
});
