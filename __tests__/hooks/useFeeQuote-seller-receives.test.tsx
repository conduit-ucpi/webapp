/**
 * useFeeQuote with the buyer paying the fee: the amount typed is what the seller receives, and the
 * escrow amount (what the buyer pays) comes back from /api/fee-quote, never worked out here.
 */
import { act, renderHook } from '@testing-library/react';
import { useFeeQuote } from '@/hooks/useFeeQuote';

jest.mock('@/components/auth/ConfigProvider', () => ({
  useConfig: () => ({
    config: {
      supportedTokens: [
        { symbol: 'USDC', address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', decimals: 6 },
      ],
    },
  }),
}));

const answer = (status: number, body: unknown) =>
  ({ ok: status < 400, status, json: async () => body }) as Response;

describe('useFeeQuote when the buyer pays the fee', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    jest.useFakeTimers();
    fetchMock.mockReset();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  afterEach(() => jest.useRealTimers());

  async function settle() {
    await act(async () => {
      jest.advanceTimersByTime(300);
    });
  }

  it('asks for the amount the seller receives and gives back what the buyer pays', async () => {
    fetchMock.mockResolvedValue(
      answer(200, { success: true, creatorFee: '1010101', amountTooSmall: false, amount: '101010101' }),
    );
    const { result } = renderHook(() => useFeeQuote(100, 'USDC', 'sellerReceives'));
    await settle();

    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      tokenAddress: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
      sellerReceives: '100000000',
    });
    expect(result.current).toEqual({ state: 'quoted', fee: 1.010101, escrowAmount: '101.010101' });
  });

  it('says too small when the factory would refuse', async () => {
    fetchMock.mockResolvedValue(answer(200, { success: true, creatorFee: null, amountTooSmall: true, amount: null }));
    const { result } = renderHook(() => useFeeQuote(0.1, 'USDC', 'sellerReceives'));
    await settle();
    expect(result.current).toEqual({ state: 'tooSmall' });
  });

  it('asks again when the side paying the fee changes', async () => {
    fetchMock.mockResolvedValue(answer(200, { success: true, creatorFee: '1000000', amountTooSmall: false, amount: '101000000' }));
    const { rerender } = renderHook(({ basis }) => useFeeQuote(100, 'USDC', basis), {
      initialProps: { basis: 'amount' as 'amount' | 'sellerReceives' },
    });
    await settle();
    rerender({ basis: 'sellerReceives' });
    await settle();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(JSON.parse(fetchMock.mock.calls[1][1].body).sellerReceives).toBe('100000000');
  });
});
