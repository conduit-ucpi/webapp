/**
 * The local /api/results route asks resultservice as the public does: with no service key.
 *
 * On the boxes Caddy sends /api/results straight to resultservice, so no key is ever attached.
 * This route (local development only) attached X_API_KEY, and resultservice reads any key as a
 * request for dispute details: a key it does not recognise is refused with 401. On 2026-12-18 a
 * funded payment therefore "timed out" on the merchant's page: every poll was refused.
 */
import { createMocks } from 'node-mocks-http';

jest.mock('@/utils/api-auth', () => ({
  requireAuth: () => 'token',
  logApiFailure: jest.fn(),
}));

const realEnv = { ...process.env };
afterEach(() => {
  process.env = { ...realEnv };
  jest.restoreAllMocks();
});

it('does not send the service key with a payment lookup', async () => {
  process.env.REPORT_SERVICE_URL = 'https://results.example';
  process.env.X_API_KEY = 'a-service-key';
  const fetchMock = jest.fn().mockResolvedValue({ status: 200, json: async () => ({ count: 0, results: [] }) });
  global.fetch = fetchMock as any;
  jest.spyOn(console, 'log').mockImplementation(() => {});
  const handler = (await import('@/pages/api/results')).default;

  const { req, res } = createMocks({ method: 'POST', body: { contractid: '6b24fd833bd9a16ded0a1e31' } });
  await handler(req as any, res as any);

  expect(res._getStatusCode()).toBe(200);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toBe('https://results.example/api/results');
  const sent = Object.keys(init.headers).map((name) => name.toLowerCase());
  expect(sent).not.toContain('x-api-key');
});
