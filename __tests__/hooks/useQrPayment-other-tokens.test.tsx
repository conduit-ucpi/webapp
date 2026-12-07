/**
 * Money sent to the payment's address in the wrong stablecoin (USDT to a USDC payment) was
 * invisible: the page read only the token asked for. When that is short, at the moments that
 * matter (the buyer back from buying, the "I have paid" run, the last check of a run), the page
 * also reads the other supported tokens there and says so in the address-polled line.
 */
import { renderHook, act } from '@testing-library/react';
import { useQrPayment } from '@/hooks/useQrPayment';
import { reportFundingEvent } from '@/lib/reportFundingEvent';

jest.mock('@/lib/reportFundingEvent', () => ({ reportFundingEvent: jest.fn() }));

const OTHER = { address: '0xUSDT', symbol: 'USDT' };

const setUp = (held: Record<string, string>) => {
  const getTokenBalance = jest.fn(async (_owner: string, token: string) => {
    if (held[token] === undefined) throw new Error('unreadable');
    return held[token];
  });
  const hook = renderHook(() =>
    useQrPayment({
      authenticatedFetch: jest.fn().mockResolvedValue({ json: async () => ({ success: false }) }),
      getTokenBalance,
      selectedTokenAddress: '0xToken',
      chainId: 8453,
      requiredAmount: 10,
      requiredAmountMicro: 10_000_000,
      createContract: jest.fn().mockResolvedValue('0xEscrow'),
      onActivated: jest.fn(),
      activation: { endpoint: '/api/chain/activate', buildBody: () => ({}) },
      otherTokens: [OTHER],
    })
  );
  return { ...hook, getTokenBalance };
};
const polled = () =>
  (reportFundingEvent as jest.Mock).mock.calls.filter(([name]) => name === 'address-polled').map(([, fields]) => fields.detail);
const create = async (result: { current: ReturnType<typeof useQrPayment> }) => {
  await act(async () => {
    await result.current.createContract();
  });
};

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  jest.clearAllTimers();
  jest.useRealTimers();
  jest.clearAllMocks();
});

it("says what else is at the address when the buyer is back and the token asked for is short", async () => {
  const { result } = setUp({ '0xToken': '0', '0xUSDT': '10' });
  await create(result);
  (reportFundingEvent as jest.Mock).mockClear();
  await act(async () => {
    await result.current.lookNow();
  });
  expect(polled()).toEqual(["on the buyer's return: 0.00 of 10.00, short; also holds 10.00 USDT"]);
});

it('does not read the other tokens on the ordinary checks of the first minutes', async () => {
  const { result, getTokenBalance } = setUp({ '0xToken': '0', '0xUSDT': '10' });
  await create(result);
  await act(async () => {
    await jest.advanceTimersByTimeAsync(30_000);
  });
  expect(getTokenBalance).not.toHaveBeenCalledWith('0xEscrow', '0xUSDT');
  expect(polled()[0]).toBe('check 1, 0s since opening: 0.00 of 10.00, short');
});

it('reads them on the last check of the run', async () => {
  const { result } = setUp({ '0xToken': '0', '0xUSDT': '3.5' });
  await create(result);
  await act(async () => {
    await jest.advanceTimersByTimeAsync(8 * 60_000);
  });
  expect(polled().at(-1)).toMatch(/: 0\.00 of 10\.00, short; also holds 3\.50 USDT, last check: waiting for "I have paid"$/);
});

it('reads them on every check after "I have paid"', async () => {
  const { result } = setUp({ '0xToken': '0', '0xUSDT': '10' });
  await create(result);
  (reportFundingEvent as jest.Mock).mockClear();
  await act(async () => {
    await result.current.checkAndActivate();
  });
  await act(async () => {
    await jest.advanceTimersByTimeAsync(20_000);
  });
  const after = polled().filter((d) => d.includes('after "I have paid"'));
  expect(after.length).toBeGreaterThan(0);
  after.forEach((d) => expect(d).toContain('; also holds 10.00 USDT'));
});

it('adds nothing when the other tokens hold nothing, or cannot be read', async () => {
  const empty = setUp({ '0xToken': '0', '0xUSDT': '0' });
  await create(empty.result);
  (reportFundingEvent as jest.Mock).mockClear();
  await act(async () => {
    await empty.result.current.lookNow();
  });
  expect(polled()).toEqual(["on the buyer's return: 0.00 of 10.00, short"]);
  empty.unmount();

  const unreadable = setUp({ '0xToken': '0' });
  await create(unreadable.result);
  (reportFundingEvent as jest.Mock).mockClear();
  await act(async () => {
    await unreadable.result.current.lookNow();
  });
  expect(polled()).toEqual(["on the buyer's return: 0.00 of 10.00, short"]);
});

it('does not look further when the token asked for is all there', async () => {
  const { result, getTokenBalance } = setUp({ '0xToken': '10', '0xUSDT': '10' });
  await create(result);
  await act(async () => {
    await result.current.lookNow();
  });
  expect(getTokenBalance).not.toHaveBeenCalledWith('0xEscrow', '0xUSDT');
});
