/**
 * /api/fee-quote with `sellerReceives`: the escrow amount a buyer must pay so the seller is left
 * with exactly that much, for the "who pays the fee?" toggle on /pay and /create.
 *
 * Worked out only by asking the factory (chainservice's fee-quote, i.e. `quoteCreatorFee`) until
 * the fee stops changing. The fake chainservice below stands in for the factory; the route must
 * never know its rule.
 */
import { createMocks } from 'node-mocks-http';
import handler from '@/pages/api/fee-quote';

const TOKEN = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
const ONE = BigInt(1_000_000);

/** The factory's answer for a 6-decimal token, as chainservice gives it. */
function factory(amount: bigint) {
  if (amount <= ONE / BigInt(1000)) return { success: true, creatorFee: '0', amountTooSmall: false, factoryAddress: '0xF' };
  const minFee = (ONE * BigInt(30)) / BigInt(100);
  if (amount <= minFee) return { success: true, creatorFee: null, amountTooSmall: true, factoryAddress: '0xF' };
  const pct = amount / BigInt(100);
  return { success: true, creatorFee: String(pct > minFee ? pct : minFee), amountTooSmall: false, factoryAddress: '0xF' };
}

const post = (body: unknown) => createMocks({ method: 'POST', body: body as any });

describe('POST /api/fee-quote with sellerReceives', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    process.env.CHAIN_SERVICE_URL = 'http://chain.test';
    fetchMock.mockReset();
    fetchMock.mockImplementation(async (_url: string, init: RequestInit) => {
      const { amount } = JSON.parse(String(init.body));
      return { ok: true, status: 200, text: async () => JSON.stringify(factory(BigInt(amount))) } as Response;
    });
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  async function ask(sellerReceives: string) {
    const { req, res } = post({ tokenAddress: TOKEN, sellerReceives });
    await handler(req as any, res as any);
    return res;
  }

  it('answers the amount whose fee leaves the seller exactly what was asked, at 1%', async () => {
    const res = await ask('100000000');
    expect(res._getStatusCode()).toBe(200);
    const body = JSON.parse(res._getData());
    expect(body).toMatchObject({ success: true, amountTooSmall: false, amount: '101010101', creatorFee: '1010101' });
    expect(BigInt(body.amount) - BigInt(body.creatorFee)).toBe(BigInt(100_000_000));
  });

  it('adds the minimum fee where 1% is less than it', async () => {
    const body = JSON.parse((await ask('1000000'))._getData());
    expect(body).toMatchObject({ amount: '1300000', creatorFee: '300000' });
  });

  it('asks chainservice for every figure and never works the fee out itself', async () => {
    await ask('100000000');
    expect(fetchMock.mock.calls.length).toBeGreaterThan(1);
    for (const [url, init] of fetchMock.mock.calls) {
      expect(url).toBe('http://chain.test/api/chain/fee-quote');
      expect(JSON.parse(String(init.body)).tokenAddress).toBe(TOKEN);
    }
  });

  it("passes chainservice's refusal through", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 503, text: async () => JSON.stringify({ success: false }) } as Response);
    const res = await ask('100000000');
    expect(res._getStatusCode()).toBe(503);
  });

  it('refuses both an amount and sellerReceives, or a malformed sellerReceives', async () => {
    for (const body of [
      { tokenAddress: TOKEN, amount: '1000000', sellerReceives: '1000000' },
      { tokenAddress: TOKEN, sellerReceives: '1.5' },
      { tokenAddress: TOKEN, sellerReceives: 1000000 },
    ]) {
      const { req, res } = post(body);
      await handler(req as any, res as any);
      expect(res._getStatusCode()).toBe(400);
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
