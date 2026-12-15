/**
 * @jest-environment node
 *
 * The Pages middleware: the page is served untouched whatever happens to the log.
 */
import { onRequest, type PagesContext } from '../../functions/_middleware';

const page = () => new Response('<html>hola</html>', { status: 200, headers: { 'content-security-policy-report-only': "default-src 'self'" } });

function context(url: string, env: PagesContext['env'], next = async () => page()) {
  const waited: Promise<unknown>[] = [];
  const ctx: PagesContext = {
    request: Object.assign(new Request(url, { headers: { 'cf-connecting-ip': '203.0.113.9' } }), { cf: { country: 'GB' } }),
    env,
    next,
    waitUntil: (p) => waited.push(p),
  };
  return { ctx, waited };
}

const fetchMock = jest.fn();
beforeEach(() => {
  fetchMock.mockReset().mockResolvedValue(new Response(null, { status: 204 }));
  global.fetch = fetchMock as unknown as typeof fetch;
});

const env = { LOKI_USER: '123', LOKI_TOKEN: 'tok' };

it('serves the page as the asset server returned it, headers included, and logs it in the background', async () => {
  const { ctx, waited } = context('https://stabledrop.me/es/?x=1', env);
  const response = await onRequest(ctx);
  expect(response.status).toBe(200);
  expect(await response.text()).toBe('<html>hola</html>');
  expect(response.headers.get('content-security-policy-report-only')).toBe("default-src 'self'");

  await Promise.all(waited);
  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toBe('https://logs-prod-035.grafana.net/loki/api/v1/push');
  expect(init.headers.Authorization).toBe(`Basic ${btoa('123:tok')}`);
  const line = JSON.parse(JSON.parse(init.body).streams[0].values[0][1]);
  expect(line).toMatchObject({ path: '/es/', query_keys: 'x', status: 200, ip: '203.0.x.x', country: 'GB' });
});

it('hands the homepage through as the asset server gave it, never a redirect (see homeVariants.test)', async () => {
  const served = page();
  const { ctx } = context('https://stabledrop.me/', env, async () => served);
  expect(await onRequest(ctx)).toBe(served);
});

it('sends nothing without the secrets', async () => {
  const { ctx, waited } = context('https://stabledrop.me/', {});
  expect((await onRequest(ctx)).status).toBe(200);
  expect(waited).toHaveLength(0);
  expect(fetchMock).not.toHaveBeenCalled();
});

it('does not log static files', async () => {
  const { ctx, waited } = context('https://stabledrop.me/_next/static/x.js', env);
  await onRequest(ctx);
  expect(waited).toHaveLength(0);
});

it('still serves the page when Loki is down', async () => {
  fetchMock.mockRejectedValue(new Error('down'));
  const { ctx, waited } = context('https://stabledrop.me/pay', env);
  expect((await onRequest(ctx)).status).toBe(200);
  await expect(Promise.all(waited)).resolves.toBeDefined();
});

it('logs a 404 with its status', async () => {
  const { ctx, waited } = context('https://stabledrop.me/wp-login.php', env, async () => new Response('nope', { status: 404 }));
  expect((await onRequest(ctx)).status).toBe(404);
  await Promise.all(waited);
  expect(JSON.parse(JSON.parse(fetchMock.mock.calls[0][1].body).streams[0].values[0][1])).toMatchObject({ path: '/wp-login.php', status: 404 });
});
