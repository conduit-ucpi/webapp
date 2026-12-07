/**
 * Coming back from a company's own page (MoonPay, Banxa, an exchange, Kraken, Link), as a
 * funding-event line: how long the buyer was away, and what the page found when it looked. Until
 * 2026-12-07 only the opening was logged, so twenty seconds of looking and eight minutes of trying
 * to pay were the same line.
 */
import { act, renderHook } from '@testing-library/react';
import { useFundingTrouble, type LookForPurchase } from '@/hooks/useFundingTrouble';
import { markPurchaseOpened } from '@/lib/purchaseMarker';
import { reportFundingEvent } from '@/lib/reportFundingEvent';

jest.mock('@/lib/reportFundingEvent', () => ({ reportFundingEvent: jest.fn() }));

const WALLET = '0x1234567890abcdef1234567890abcdef12345678';
const KRAKEN = { logged: 'Kraken', name: 'Kraken', route: 'wallet' as const };
const MOONPAY = { logged: 'MoonPay', name: 'MoonPay', route: 'payment' as const };

/** What is there at each look, in order: the first is the look when it is opened. */
const lookFinding = (...held: (number | null)[]) =>
  jest.fn(async () => {
    const next = held.length > 1 ? held.shift()! : held[0];
    return next === null ? null : { held: next, needed: 2 };
  }) as unknown as LookForPurchase;

const setUp = (look?: LookForPurchase) =>
  renderHook(() => useFundingTrouble({ walletAddress: WALLET, funded: false, look }));
const awayFor = async (ms: number) => {
  await act(async () => {
    window.dispatchEvent(new Event('blur'));
    jest.advanceTimersByTime(ms);
    window.dispatchEvent(new Event('focus'));
    await jest.advanceTimersByTimeAsync(1000);
  });
};
const cameBack = () =>
  (reportFundingEvent as jest.Mock).mock.calls.filter(([name]) => name === 'came-back').map(([, fields]) => fields);

beforeEach(() => {
  jest.useFakeTimers();
  window.localStorage.clear();
  (reportFundingEvent as jest.Mock).mockClear();
});
afterEach(() => jest.useRealTimers());

it('logs how long the buyer was away, and that nothing new had arrived', async () => {
  const { result } = setUp(lookFinding(0, 0));
  await act(async () => result.current.opened(KRAKEN));
  await awayFor(272_000);
  expect(cameBack()).toEqual([{ wallet: WALLET, provider: 'Kraken', route: 'wallet', detail: 'away 4:32: nothing new (0.00 of 2.00)' }]);
});

it('logs a purchase that arrived short, and one that arrived in full', async () => {
  const short = setUp(lookFinding(0, 1.5));
  await act(async () => short.result.current.opened(MOONPAY));
  await awayFor(60_000);
  expect(cameBack().at(-1)).toEqual({ wallet: WALLET, provider: 'MoonPay', route: 'payment', detail: 'away 1:00: short (1.50 of 2.00)' });
  short.unmount();

  const full = setUp(lookFinding(0, 2));
  await act(async () => full.result.current.opened(KRAKEN));
  await awayFor(600_000);
  expect(cameBack().at(-1)!.detail).toBe('away 10:00: all there (2.00 of 2.00)');
});

it('says when it could not look', async () => {
  const { result } = setUp(lookFinding(null));
  await act(async () => result.current.opened(KRAKEN));
  await awayFor(30_000);
  expect(cameBack()).toEqual([expect.objectContaining({ detail: 'away 0:30: could not look' })]);
});

it('logs a return too quick to have tried, and the real one after it', async () => {
  const { result } = setUp(lookFinding(0, 0));
  await act(async () => result.current.opened(KRAKEN));
  await awayFor(2000);
  await awayFor(90_000);
  expect(cameBack().map((e) => e.detail)).toEqual(['away 0:02: too soon to have tried', 'away 1:30: nothing new (0.00 of 2.00)']);
});

it('logs a page reloaded while a company was open, with how long since it was opened', async () => {
  markPurchaseOpened(WALLET, KRAKEN, 0, Date.now() - 95_000);
  setUp(lookFinding(0));
  await act(async () => {
    await jest.advanceTimersByTimeAsync(1000);
  });
  expect(cameBack()).toEqual([
    { wallet: WALLET, provider: 'Kraken', route: 'wallet', detail: 'page reloaded 1:35 after opening: nothing new (0.00 of 2.00)' },
  ]);
});

it('logs nothing for the card window, which reports back itself', async () => {
  const { result } = setUp(lookFinding(0, 0));
  await act(async () => result.current.opened({ logged: 'Privy', route: 'wallet', inPage: true }));
  await awayFor(60_000);
  expect(cameBack()).toEqual([]);
});
