/**
 * The payment contract's limits on delivery mode, from chainservice, with no session: a seller
 * is shown them while still filling in the form.
 */
import { createMocks } from 'node-mocks-http';
import handler from '@/pages/api/chain/delivery-terms';

describe('GET /api/chain/delivery-terms', () => {
  const realFetch = global.fetch;
  const fetchMock = jest.fn();
  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock as any;
    process.env.CHAIN_SERVICE_URL = 'http://chainservice:8978';
  });
  afterAll(() => { global.fetch = realFetch; });

  it("asks chainservice and passes its answer on, with no session", async () => {
    const answer = { success: true, minDisputeWindowSeconds: 259200, minBackstopSeconds: 8640000 };
    fetchMock.mockResolvedValue({ status: 200, text: async () => JSON.stringify(answer) });
    const { req, res } = createMocks({ method: 'GET' });

    await handler(req as any, res as any);

    expect(fetchMock.mock.calls[0][0]).toBe('http://chainservice:8978/api/chain/delivery-terms');
    expect(res._getStatusCode()).toBe(200);
    expect(JSON.parse(res._getData())).toEqual(answer);
  });

  it("passes chainservice's 503 on, so no figure is shown", async () => {
    fetchMock.mockResolvedValue({ status: 503, text: async () => JSON.stringify({ success: false }) });
    const { req, res } = createMocks({ method: 'GET' });

    await handler(req as any, res as any);

    expect(res._getStatusCode()).toBe(503);
  });

  it('takes GET only', async () => {
    const { req, res } = createMocks({ method: 'POST' });
    await handler(req as any, res as any);
    expect(res._getStatusCode()).toBe(405);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
