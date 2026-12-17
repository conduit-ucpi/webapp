/**
 * The group link report: an admin's own session, checked here with userservice before
 * contractservice (which checks again) is asked anything.
 */
import { createMocks } from 'node-mocks-http';
import type { NextApiRequest, NextApiResponse } from 'next';
import handler from '@/pages/api/contracts/reporting/refs';

const fetchMock = jest.fn();
const BODY = { createdTimestampFrom: 1, createdTimestampTo: 2 };
const ROWS = [{ ref: 'group-a', month: '2026-12', payments: 3, funded: 2, fundedVolume: { USDC: 75000000 } }];
const serviceCalls = () => fetchMock.mock.calls.filter(([url]) => !String(url).includes('/api/user/identity'));

function userserviceSays(identity: { userType: string } | null) {
  fetchMock.mockImplementation(async (url: string) => {
    if (String(url).includes('/api/user/identity')) {
      return identity ? { ok: true, status: 200, json: async () => identity } : { ok: false, status: 401, json: async () => ({}) };
    }
    return { ok: true, status: 200, text: async () => JSON.stringify(ROWS) };
  });
}

async function call(method: 'POST' | 'GET', signedIn: boolean) {
  const { req, res } = createMocks({ method, body: BODY, headers: signedIn ? { cookie: 'AUTH-TOKEN=a-token' } : {} });
  await handler(req as unknown as NextApiRequest, res as unknown as NextApiResponse);
  return res;
}

beforeEach(() => {
  jest.clearAllMocks();
  global.fetch = fetchMock as any;
  process.env.USER_SERVICE_URL = 'http://userservice';
  process.env.CONTRACT_SERVICE_URL = 'http://contractservice';
  jest.spyOn(console, 'error').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

it('with no session is refused, and nothing is asked of any service', async () => {
  userserviceSays({ userType: 'admin' });
  expect((await call('POST', false))._getStatusCode()).toBe(401);
  expect(fetchMock).not.toHaveBeenCalled();
});

it('by a signed-in user who is not an admin is refused before contractservice is reached', async () => {
  userserviceSays({ userType: 'normal' });
  expect((await call('POST', true))._getStatusCode()).toBe(403);
  expect(serviceCalls()).toEqual([]);
});

it('by an admin goes to contractservice with the range and their own token, and answers its rows', async () => {
  userserviceSays({ userType: 'admin' });

  const res = await call('POST', true);

  expect(res._getStatusCode()).toBe(200);
  expect(JSON.parse(res._getData())).toEqual(ROWS);
  const [[url, init]] = serviceCalls();
  expect(url).toBe('http://contractservice/api/contracts/reporting/refs');
  expect(init.method).toBe('POST');
  expect(JSON.parse(init.body)).toEqual(BODY);
  expect(init.headers.Authorization).toBe('Bearer a-token');
});

it('answers only POST', async () => {
  userserviceSays({ userType: 'admin' });
  expect((await call('GET', true))._getStatusCode()).toBe(405);
  expect(fetchMock).not.toHaveBeenCalled();
});
