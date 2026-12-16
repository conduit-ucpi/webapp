/**
 * ReDoc at its own path. Its page names the spec as ../../openapi.json, which is right only from
 * /api/ap2/settle/doc/redoc: served at /api/ap2/settle/doc?redoc the browser resolved it to
 * /api/openapi.json, a 404, and ReDoc showed "Something went wrong" (test and production,
 * 16 Dec 2026).
 */
import { createMocks } from 'node-mocks-http';
import redocHandler from '@/pages/api/ap2/settle/doc/redoc';

const fetchMock = jest.fn();

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockResolvedValue({ status: 200, text: async () => '<html><redoc spec-url="../../openapi.json"></redoc></html>' });
  global.fetch = fetchMock as any;
  process.env.AP2_SERVICE_URL = 'http://ap2service:8984';
});

it('serves ReDoc from ap2service at a path its relative spec URL resolves from', async () => {
  const { req, res } = createMocks({ method: 'GET', query: {} });
  await redocHandler(req as any, res as any);
  expect(fetchMock.mock.calls[0][0]).toBe('http://ap2service:8984/settle/doc/redoc');
  expect(res._getStatusCode()).toBe(200);
  expect(res._getData()).toContain('../../openapi.json');
  // From /api/ap2/settle/doc/redoc, ../../openapi.json is the spec route that exists.
  expect(new URL('../../openapi.json', 'https://api.example/api/ap2/settle/doc/redoc').pathname).toBe('/api/ap2/openapi.json');
});

it('passes the language and the brand on, and nothing else', async () => {
  const { req, res } = createMocks({ method: 'GET', query: { lang: 'es', b: 'cobro', x: '1' } });
  await redocHandler(req as any, res as any);
  expect(fetchMock.mock.calls[0][0]).toBe('http://ap2service:8984/settle/doc/redoc?lang=es&b=cobro');
});

it('answers only GET', async () => {
  const { req, res } = createMocks({ method: 'POST' });
  await redocHandler(req as any, res as any);
  expect(res._getStatusCode()).toBe(405);
  expect(fetchMock).not.toHaveBeenCalled();
});
