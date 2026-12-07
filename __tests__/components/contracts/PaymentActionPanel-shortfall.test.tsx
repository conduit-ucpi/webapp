/**
 * A wallet still short after a purchase into it. Step 2's main button used to sit greyed, saying
 * "Finish step 1 first", above a step 1 that was already ticked: the buyer had no way on but to
 * notice the step 1 box could be pressed (seen 2026-12-07, a wallet holding 1.39 of 2 USDC).
 *
 * Now the button is live and says what is missing: "Add 0.62 USDC more", and pressing it opens
 * step 1 to buy it. While a purchase is on its way the line above says so, with how long it has
 * been: "Waiting for USDC to arrive · 3:42". Once the money is there the button is Pay.
 *
 * Every part of it is logged (add-more-shown, add-more-pressed with the timer as it read,
 * pay-ready with how long the wait was), and so is every step box pressed (step-opened), with
 * how long the buyer had spent on the step they left: this is where buyers get stuck.
 */
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import PaymentActionPanel, { type PaymentConversion } from '@/components/contracts/PaymentActionPanel';
import { useOnrampMinimum } from '@/hooks/useOnrampMinimum';
import { useCoinbaseAvailability } from '@/hooks/useCoinbaseAvailability';
import { useLinkAvailability } from '@/hooks/useLinkAvailability';
import { reportFundingEvent } from '@/lib/reportFundingEvent';

jest.mock('@/hooks/useOnrampMinimum');
jest.mock('@/hooks/useCoinbaseAvailability');
jest.mock('@/hooks/useLinkAvailability');
jest.mock('@/lib/reportFundingEvent', () => ({ reportFundingEvent: jest.fn() }));
jest.mock('@/lib/reportOnrampStatus', () => ({ reportOnrampStatus: jest.fn() }));
jest.mock('@/lib/visitorCountry', () => ({ visitorCountry: () => Promise.resolve(null) }));
jest.mock('@/lib/coinbaseOnramp', () => ({ ONRAMP_RETURN_MESSAGE: 'coinbase-onramp-return', openCoinbaseOnramp: jest.fn() }));
jest.mock('@/components/auth/ConfigProvider', () => ({
  useConfig: () => ({ config: { coinbaseProjectId: 'p', chainId: 8453 } }),
}));
const mockFundWallet = jest.fn();
jest.mock('@/components/auth/SimpleAuthProvider', () => ({
  useAuth: () => ({ canFundWallet: () => true, fundWallet: (options: unknown) => mockFundWallet(options) }),
}));

const WALLET = '0x1234567890abcdef1234567890abcdef12345678';
const onRefreshBalance = jest.fn();
const props = (overrides: Record<string, unknown> = {}) => ({
  amountLabel: '2 USDC',
  amountInTokens: 2,
  balanceFloat: 1.3852,
  tokenSymbol: 'USDC',
  tokenAddress: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
  tokenDecimals: 6,
  chainId: 8453,
  walletAddress: WALLET,
  networkName: 'Base',
  isLoadingBalance: false,
  hasInsufficientBalance: true,
  isSameAddress: false,
  isPaymentInProgress: false,
  onPay: jest.fn(),
  onPayFromExternalWallet: jest.fn(),
  onRefreshBalance,
  ...overrides,
});

const steps = () => within(screen.getByRole('list', { name: 'The three steps to pay this' })).getAllByRole('button');
const step = (n: 1 | 2 | 3) => steps()[n - 1];
const opened = () => steps().filter((button) => button.getAttribute('aria-expanded') === 'true').map((button) => button.textContent);
const addMore = (amount: string) => screen.queryByRole('button', { name: `Add ${amount} USDC more` });
const logged = (event: string) =>
  (reportFundingEvent as jest.Mock).mock.calls.filter(([name]) => name === event).map(([, fields]) => fields);
const pass = (ms: number) =>
  act(() => {
    jest.advanceTimersByTime(ms);
  });

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  (useOnrampMinimum as jest.Mock).mockReturnValue(null);
  (useCoinbaseAvailability as jest.Mock).mockReturnValue({ unavailable: false, countryName: null, overrule: jest.fn() });
  (useLinkAvailability as jest.Mock).mockReturnValue({ unavailable: false, countryName: null, overrule: jest.fn() });
});
afterEach(() => {
  jest.clearAllTimers();
  jest.useRealTimers();
});

/** The buyer pays by card (Privy) into the wallet, and Privy says the purchase is processing. */
const buyByCard = async (overrides: Record<string, unknown> = {}) => {
  mockFundWallet.mockResolvedValue({ status: 'processing', detail: 'submitted' });
  const view = render(<PaymentActionPanel {...props(overrides)} />);
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: /Continue with Card, Apple Pay or Google Pay/ }));
  });
  return view;
};

describe('card or bank, buying the token itself into the wallet', () => {
  it('step 2 offers a live "Add … more" with the shortfall, and a timer while the purchase is on its way', async () => {
    await buyByCard();
    expect(opened()).toEqual(['2Step 2: Finish the payment']);
    expect(addMore('0.62')).toBeEnabled();
    expect(screen.queryByRole('button', { name: /Pay 2 USDC from this wallet/ })).toBeNull();
    expect(screen.queryByText(/Finish step 1 first/)).toBeNull();
    expect(screen.getByText('Waiting for USDC to arrive · 0:00')).toBeInTheDocument();

    pass(3 * 60_000 + 42_000);
    expect(screen.getByText('Waiting for USDC to arrive · 3:42')).toBeInTheDocument();
  });

  it('does not tick step 1 while the wallet is still short', async () => {
    await buyByCard();
    expect(step(1)).not.toHaveTextContent('✓');
    expect(step(1)).toHaveTextContent('1Step 1: Buy USDC');
  });

  it('pressing it opens step 1 to buy more, and logs the press with the timer as it read', async () => {
    await buyByCard();
    pass(3 * 60_000 + 42_000);
    fireEvent.click(addMore('0.62')!);
    expect(opened()).toEqual(['1Step 1: Buy USDC']);
    expect(screen.getByRole('button', { name: /Continue with Kraken/ })).toBeEnabled();
    expect(logged('add-more-pressed')).toEqual([
      expect.objectContaining({ wallet: WALLET, amount: '0.62', provider: 'Privy', route: 'wallet', detail: 'buy flow, timer 3:42' }),
    ]);
  });

  it('logs once that it was shown, with what it offered and the timer', async () => {
    await buyByCard();
    pass(10_000);
    expect(logged('add-more-shown')).toEqual([
      expect.objectContaining({ wallet: WALLET, amount: '0.62', provider: 'Privy', route: 'wallet', detail: 'buy flow, timer 0:00' }),
    ]);
  });

  it('follows a part arriving: the amount drops and the timer keeps going', async () => {
    const { rerender } = await buyByCard();
    pass(60_000);
    rerender(<PaymentActionPanel {...props({ balanceFloat: 1.8852 })} />);
    expect(addMore('0.12')).toBeEnabled();
    expect(screen.getByText('Waiting for USDC to arrive · 1:00')).toBeInTheDocument();
  });

  it('becomes Pay when the money arrives while the buyer watches, and logs how long it took', async () => {
    const { rerender } = await buyByCard();
    pass(2 * 60_000 + 5_000);
    rerender(<PaymentActionPanel {...props({ balanceFloat: 2.5, hasInsufficientBalance: false })} />);
    expect(screen.getByRole('button', { name: 'Pay 2 USDC from this wallet' })).toBeEnabled();
    expect(addMore('0.62')).toBeNull();
    expect(logged('pay-ready')).toEqual([
      expect.objectContaining({ wallet: WALLET, amount: '2.50', provider: 'Privy', route: 'wallet', detail: 'buy flow, after 2:05 waiting' }),
    ]);
  });

  it('drops the timer after half an hour, when the page stops checking, but keeps the button', async () => {
    await buyByCard();
    pass(30 * 60_000);
    expect(screen.queryByText(/Waiting for USDC to arrive/)).toBeNull();
    expect(addMore('0.62')).toBeEnabled();
  });

  it('before any company is chosen, step 2 offers the same live "Add … more", with no timer', () => {
    render(<PaymentActionPanel {...props()} />);
    fireEvent.click(step(2));
    expect(addMore('0.62')).toBeEnabled();
    expect(screen.queryByRole('button', { name: 'Finish the payment' })).toBeNull();
    expect(screen.queryByText(/Finish step 1 first/)).toBeNull();
    expect(screen.queryByText(/Waiting for USDC to arrive/)).toBeNull();
    expect(logged('add-more-shown')).toEqual([expect.objectContaining({ amount: '0.62', detail: 'buy flow, no timer' })]);
    fireEvent.click(addMore('0.62')!);
    expect(opened()).toEqual(['1Step 1: Buy USDC']);
    expect(screen.getByRole('button', { name: /Continue with Kraken/ })).toBeEnabled();
  });

  it("offers nothing live on a seller's preview", () => {
    render(<PaymentActionPanel {...props({ preview: true })} />);
    fireEvent.click(step(2));
    expect(screen.queryByRole('button', { name: /^Add .* more$/ })).toBeNull();
    expect(logged('add-more-shown')).toEqual([]);
  });
});

describe('card or bank, a token paid by converting the one bought (USDT from USDC)', () => {
  const conversion = (overrides: Partial<PaymentConversion> = {}): PaymentConversion => ({
    fromSymbol: 'USDC',
    fromTokenAddress: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
    fromTokenDecimals: 6,
    fromBalance: 5,
    cost: 19.985028,
    status: 'short',
    ...overrides,
  });
  const usdt = (overrides: Record<string, unknown> = {}) =>
    props({
      amountLabel: '20 USDT',
      amountInTokens: 20,
      balanceFloat: 0,
      tokenSymbol: 'USDT',
      tokenAddress: '0xfde4C96c8593536E31F229EA8f37b2ADa2699bb2',
      conversion: conversion(),
      ...overrides,
    });
  beforeEach(() => {
    jest.spyOn(window, 'open').mockImplementation(() => null);
  });
  afterEach(() => jest.restoreAllMocks());

  it('step 2 says how much USDC more, live, and opens step 1 when pressed', () => {
    render(<PaymentActionPanel {...usdt()} />);
    fireEvent.click(step(2));
    // 19.985028 plus 1%, up to the cent, is 20.19; the wallet holds 5.
    expect(addMore('15.19')).toBeEnabled();
    expect(screen.queryByRole('button', { name: /Pay 20 USDT with your USDC/ })).toBeNull();
    fireEvent.click(addMore('15.19')!);
    expect(opened()).toEqual(['1Step 1: Buy USDC']);
    expect(logged('add-more-pressed')).toEqual([
      expect.objectContaining({ amount: '15.19', route: 'wallet', detail: 'convert flow, no timer' }),
    ]);
  });

  it('times the wait once a company is opened', () => {
    render(<PaymentActionPanel {...usdt()} />);
    fireEvent.click(screen.getByRole('button', { name: /Continue with Kraken/ }));
    expect(opened()).toEqual(['2Step 2: Convert and pay']);
    pass(65_000);
    expect(screen.getByText('Waiting for USDC to arrive · 1:05')).toBeInTheDocument();
    expect(addMore('15.19')).toBeEnabled();
  });

  it('keeps the button greyed while the price is being checked: there is no shortfall to name yet', () => {
    render(<PaymentActionPanel {...usdt({ conversion: conversion({ cost: null, status: 'quoting' }) })} />);
    fireEvent.click(step(2));
    expect(screen.getByRole('button', { name: /Pay 20 USDT with your USDC/ })).toBeDisabled();
    expect(screen.queryByRole('button', { name: /^Add .* more$/ })).toBeNull();
  });
});

describe('step boxes', () => {
  it('logs each step pressed, with the step the buyer left and how long they were on it', () => {
    render(<PaymentActionPanel {...props()} />);
    pass(12_000);
    fireEvent.click(step(2));
    pass(75_000);
    fireEvent.click(step(1));
    expect(logged('step-opened').map((fields) => fields.detail)).toEqual([
      'buy flow, step 2, left step 1 after 0:12',
      'buy flow, step 1, left step 2 after 1:15',
    ]);
    expect(logged('step-opened')[0]).toEqual(expect.objectContaining({ wallet: WALLET }));
  });
});
