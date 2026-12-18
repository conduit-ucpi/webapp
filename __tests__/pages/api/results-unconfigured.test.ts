/**
 * /api/results on the web app's own server is a proxy to resultservice, used where nothing in
 * front of the app routes that path itself (local development; on the boxes Caddy does).
 *
 * With REPORT_SERVICE_URL unset it used to proxy to https://stabledrop.me, which has been the
 * static site since September 2026 and answers 405. The checkout's verification then polled a
 * 405 for 30 seconds and reported a timeout, with nothing saying why.
 */
import { createMocks } from 'node-mocks-http';
import type { NextApiRequest, NextApiResponse } from 'next';
import handler from '@/pages/api/results';

const fetchMock = jest.fn();
const realFetch = global.fetch;
const saved = process.env.REPORT_SERVICE_URL;

async function ask() {
  const { req, res } = createMocks({ method: 'POST', headers: { cookie: 'AUTH-TOKEN=a-token' }, body: { contractid: 'c-1' } as any });
  await handler(req as unknown as NextApiRequest, res as unknown as NextApiResponse);
  return { status: res._getStatusCode(), body: JSON.parse(res._getData()) };
}

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockResolvedValue({ status: 200, json: async () => ({ count: 0, results: [] }) });
  global.fetch = fetchMock as unknown as typeof fetch;
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  global.fetch = realFetch;
  if (saved === undefined) delete process.env.REPORT_SERVICE_URL;
  else process.env.REPORT_SERVICE_URL = saved;
  jest.restoreAllMocks();
});

it.each([undefined, '', '  '])('says the lookup is not configured (REPORT_SERVICE_URL=%p) and asks nobody', async (value) => {
  if (value === undefined) delete process.env.REPORT_SERVICE_URL;
  else process.env.REPORT_SERVICE_URL = value;

  const answer = await ask();

  expect(answer.status).toBe(503);
  expect(answer.body.error).toContain('REPORT_SERVICE_URL');
  expect(fetchMock).not.toHaveBeenCalled();
});

it('proxies to the configured resultservice', async () => {
  process.env.REPORT_SERVICE_URL = 'https://results.example/';

  const answer = await ask();

  expect(answer.status).toBe(200);
  expect(fetchMock.mock.calls[0][0]).toBe('https://results.example/api/results');
  expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ contractid: 'c-1' });
});
