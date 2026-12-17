/**
 * A group admin's report: the signed-in person's own credentials go on to communitiesservice,
 * which decides whose groups they see (theirs, or every group for an admin).
 */
import { createMocks } from 'node-mocks-http';
import handler from '@/pages/api/communities/report';

const fetchMock = jest.fn();
global.fetch = fetchMock as unknown as typeof fetch;

const call = async (query: Record<string, string>, method = 'GET', cookie = 'AUTH-TOKEN=tok; session=sess') => {
  const { req, res } = createMocks({ method: method as 'GET', query, headers: { cookie } });
  await handler(req as any, res as any);
  return res;
};

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockResolvedValue({ ok: true, status: 200, text: async () => '[{"slug":"group-a","payments":1}]' });
  process.env.COMMUNITIES_SERVICE_URL = 'http://communitiesservice:8982';
});

it("forwards the person's own session to communitiesservice and passes its answer on", async () => {
  const res = await call({ since: '2026-12-01' });

  expect(res._getStatusCode()).toBe(200);
  expect(JSON.parse(res._getData())).toEqual([{ slug: 'group-a', payments: 1 }]);
  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toBe('http://communitiesservice:8982/api/communities/report?since=2026-12-01');
  expect(init.headers.Cookie).toContain('session=sess');
  expect(init.headers.Authorization).toBe('Bearer tok');
});

it('asks without a date when none is given', async () => {
  await call({});
  expect(fetchMock.mock.calls[0][0]).toBe('http://communitiesservice:8982/api/communities/report');
});

it('refuses a since that is not a date, before calling anyone', async () => {
  for (const since of ['yesterday', '2026-12-01&x=1', '../admin']) {
    expect((await call({ since }))._getStatusCode()).toBe(400);
  }
  expect(fetchMock).not.toHaveBeenCalled();
});

it('needs a signed-in person', async () => {
  expect((await call({}, 'GET', ''))._getStatusCode()).toBe(401);
  expect(fetchMock).not.toHaveBeenCalled();
});

it('refuses anything but GET', async () => {
  expect((await call({}, 'POST'))._getStatusCode()).toBe(405);
});
