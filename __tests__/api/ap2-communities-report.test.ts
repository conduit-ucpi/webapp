/**
 * /api/ap2/communities/report: the address the MCP tool communities_report asks. ap2service decides
 * who the caller is (session, access code or merchant key) and answers 401 itself.
 */
import { createMocks } from 'node-mocks-http';
import handler from '@/pages/api/ap2/communities/report';
import * as serviceProxy from '@/lib/server/serviceProxy';

jest.mock('@/lib/server/serviceProxy', () => ({
  ...jest.requireActual('@/lib/server/serviceProxy'),
  proxyToService: jest.fn()
}));

const proxyToService = serviceProxy.proxyToService as jest.Mock;

describe('GET /api/ap2/communities/report', () => {
  beforeEach(() => proxyToService.mockReset());

  it('asks ap2service for the report and leaves who may ask to it', async () => {
    const { req, res } = createMocks({ method: 'GET' });
    await handler(req as any, res as any);

    const options = proxyToService.mock.calls[0][2];
    expect(options.service).toBe('ap2');
    expect(options.path).toBe('/communities/report');
    expect(options.method).toBe('GET');
    expect(options.requiresAuth).toBe(false);
  });

  it('carries a since that is a date', async () => {
    const { req, res } = createMocks({ method: 'GET', query: { since: '2026-12-01' } });
    await handler(req as any, res as any);

    expect(proxyToService.mock.calls[0][2].path).toBe('/communities/report?since=2026-12-01');
  });

  it('refuses a since that is not a date without asking ap2service', async () => {
    const { req, res } = createMocks({ method: 'GET', query: { since: '1 Dec' } });
    await handler(req as any, res as any);

    expect(res._getStatusCode()).toBe(400);
    expect(proxyToService).not.toHaveBeenCalled();
  });

  it('answers GET only', async () => {
    const { req, res } = createMocks({ method: 'POST' });
    await handler(req as any, res as any);

    expect(res._getStatusCode()).toBe(405);
    expect(proxyToService).not.toHaveBeenCalled();
  });
});
