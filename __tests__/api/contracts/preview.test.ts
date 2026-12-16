/**
 * @jest-environment node
 *
 * GET /api/contracts/[id]/preview: public, rate limited, and every "no" the same 404.
 */
import { createMocks } from 'node-mocks-http';
import handler from '@/pages/api/contracts/[id]/preview';

const SELLER = '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0';
const stored = {
  id: 'req-1',
  amount: 12_500_000,
  currencySymbol: 'USDC',
  description: 'Logo design',
  expiryTimestamp: 1900000000,
  deliveryDisputeWindow: 0,
  sellerAddress: SELLER,
  sellerEmail: 'seller@example.com',
  buyerEmail: 'leaked@example.com',
};

let ip = 0;
const call = async (id: unknown = 'req-1', method = 'GET', address?: string) => {
  const { req, res } = createMocks({
    method: method as any,
    query: { id } as any,
    headers: { 'x-forwarded-for': address ?? `10.0.0.${++ip}` },
  });
  await handler(req as any, res as any);
  return { status: res._getStatusCode(), body: res._getStatusCode() === 405 || res._getData() === '' ? undefined : JSON.parse(res._getData()) };
};

const realFetch = global.fetch;
let fetchMock: jest.Mock;
beforeEach(() => {
  process.env.CONTRACT_SERVICE_URL = 'http://contractservice:8080/';
  fetchMock = jest.fn().mockResolvedValue({ ok: true, json: async () => stored });
  global.fetch = fetchMock as any;
});
afterAll(() => {
  global.fetch = realFetch;
});

it("asks contractservice's public preview, with no session or key", async () => {
  await call();
  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toBe('http://contractservice:8080/api/contracts/req-1/preview');
  expect(JSON.stringify(init.headers)).not.toMatch(/authorization|api-key|cookie/i);
});

it('passes on the display terms only, emails partly hidden', async () => {
  const { status, body } = await call();
  expect(status).toBe(200);
  expect(body.sellerEmail).toBe('se***@example.com');
  expect(body).not.toHaveProperty('buyerEmail');
  expect(body.amount).toBe(12_500_000);
});

it('answers every refusal with the same 404', async () => {
  const answers = [];
  fetchMock.mockResolvedValueOnce({ ok: false, status: 404, json: async () => ({ error: 'claimed' }) });
  answers.push(await call());
  fetchMock.mockResolvedValueOnce({ ok: false, status: 500, json: async () => ({}) });
  answers.push(await call());
  fetchMock.mockRejectedValueOnce(new Error('ECONNREFUSED'));
  answers.push(await call());
  fetchMock.mockResolvedValueOnce({ ok: true, json: async () => ({ ...stored, id: 'someone-else' }) });
  answers.push(await call());
  fetchMock.mockResolvedValueOnce({ ok: true, json: async () => ({ hello: 'world' }) });
  answers.push(await call());
  answers.push(await call('../../contracts#'));
  for (const answer of answers) expect(answer).toEqual({ status: 404, body: { error: 'Not found' } });
});

it('is a 404 when contractservice is not configured', async () => {
  delete process.env.CONTRACT_SERVICE_URL;
  expect((await call()).status).toBe(404);
  expect(fetchMock).not.toHaveBeenCalled();
});

it('only answers GET', async () => {
  expect((await call('req-1', 'POST')).status).toBe(405);
});

it('limits how many requests one address can read', async () => {
  const statuses = [];
  for (let i = 0; i < 61; i++) statuses.push((await call(`req-${i}`, 'GET', '203.0.113.9')).status);
  expect(statuses.slice(0, 60).every((s) => s !== 429)).toBe(true);
  expect(statuses[60]).toBe(429);
});
