/**
 * One polling system on the pay page (lib/balanceWatch): one timer, reading the buyer's wallet
 * (PaymentActionPanel) and the payment's own address (useQrPayment) each on its own schedule. They
 * used to run two timers side by side. A poll stops only when:
 *  - the money it looks for is there (for USDT paid with USDC: enough USDC to convert), or
 *  - it has gone on too long: the wallet 30 minutes, restarted by each way of buying opened; the
 *    address 7 minutes from page open, and 2 after "I have paid".
 * What a company says ("completed", "cancelled") ends nothing: only a read does. The wallet is
 * watched from page open while it is short.
 */
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import PaymentActionPanel, { type PaymentConversion } from '@/components/contracts/PaymentActionPanel';
import { useQrPayment } from '@/hooks/useQrPayment';
import { useOnrampMinimum } from '@/hooks/useOnrampMinimum';
import { useCoinbaseAvailability } from '@/hooks/useCoinbaseAvailability';
import { useLinkAvailability } from '@/hooks/useLinkAvailability';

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
  amountLabel: '20 USDC',
  amountInTokens: 20,
  balanceFloat: 0,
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

const getTokenBalance = jest.fn();
const qrParams = () => ({
  authenticatedFetch: jest.fn(),
  getTokenBalance,
  selectedTokenAddress: '0xToken',
  chainId: 8453,
  requiredAmount: 20,
  requiredAmountMicro: 20_000_000,
  createContract: async () => '0xEscrow',
  onActivated: jest.fn(),
  activation: { endpoint: '/api/x', buildBody: () => ({}) },
  existingContractAddress: '0xEscrow',
});

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  getTokenBalance.mockResolvedValue('0');
  (useOnrampMinimum as jest.Mock).mockReturnValue(null);
  (useCoinbaseAvailability as jest.Mock).mockReturnValue({ unavailable: false, countryName: null, overrule: jest.fn() });
  (useLinkAvailability as jest.Mock).mockReturnValue({ unavailable: false, countryName: null, overrule: jest.fn() });
});
afterEach(() => {
  jest.clearAllTimers();
  jest.useRealTimers();
});

const pass = async (ms: number) => {
  await act(async () => {
    await jest.advanceTimersByTimeAsync(ms);
  });
};
const buyByCard = async (status: string, overrides: Record<string, unknown> = {}) => {
  mockFundWallet.mockResolvedValue({ status, detail: 'submitted' });
  const view = render(<PaymentActionPanel {...props(overrides)} />);
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: /Continue with Card, Apple Pay or Google Pay/ }));
  });
  return view;
};

describe('the wallet is watched from page open while it is short', () => {
  it('reads every 30 seconds with nothing opened yet', async () => {
    render(<PaymentActionPanel {...props()} />);
    await pass(90_000);
    expect(onRefreshBalance).toHaveBeenCalledTimes(3);
  });

  it('is not watched when it can already pay, nor on a seller\'s preview', async () => {
    render(<PaymentActionPanel {...props({ balanceFloat: 50, hasInsufficientBalance: false })} />);
    render(<PaymentActionPanel {...props({ preview: true })} />);
    await pass(5 * 60_000);
    expect(onRefreshBalance).not.toHaveBeenCalled();
  });

  it('stops after 30 minutes, and opening a way of buying starts the 30 minutes again', async () => {
    render(<PaymentActionPanel {...props()} />);
    await pass(30 * 60_000);
    expect(onRefreshBalance).toHaveBeenCalledTimes(60);
    onRefreshBalance.mockClear();
    await pass(5 * 60_000);
    expect(onRefreshBalance).not.toHaveBeenCalled();

    mockFundWallet.mockResolvedValue({ status: 'processing', detail: 'submitted' });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Continue with Card, Apple Pay or Google Pay/ }));
    });
    onRefreshBalance.mockClear();
    await pass(60_000);
    expect(onRefreshBalance).toHaveBeenCalledTimes(2);
  });
});

describe('one polling system: the wallet and the payment address from one timer', () => {
  it('reads both, each on its own schedule, and neither stops the other', async () => {
    renderHook(() => useQrPayment(qrParams()));
    await buyByCard('processing');
    getTokenBalance.mockClear();
    onRefreshBalance.mockClear();
    await pass(60_000);
    // The address every 10 seconds in its first two minutes, the wallet every 30.
    expect(getTokenBalance).toHaveBeenCalledTimes(6);
    expect(onRefreshBalance).toHaveBeenCalledTimes(2);
  });

  it('"I have paid" restarts the look at the address and leaves the wallet poll and its timer running', async () => {
    const { result } = renderHook(() => useQrPayment(qrParams()));
    await buyByCard('processing');
    await pass(8 * 60_000);
    getTokenBalance.mockClear();
    await act(async () => {
      await result.current.checkAndActivate();
    });
    onRefreshBalance.mockClear();
    getTokenBalance.mockClear();
    await pass(60_000);
    expect(getTokenBalance).toHaveBeenCalledTimes(3);
    expect(onRefreshBalance).toHaveBeenCalledTimes(2);
    expect(screen.getByText(/Waiting for USDC to arrive/)).toBeInTheDocument();
  });
});

describe('every poll stops once the money it looks for is there', () => {
  it('the payment address: no more reads once the amount has arrived', async () => {
    getTokenBalance.mockResolvedValue('20');
    renderHook(() => useQrPayment({ ...qrParams(), activation: { endpoint: '/api/x', run: async () => false } }));
    await pass(0);
    await pass(2 * 60_000);
    // The first read, and the read before activating. Nothing on the schedule after that.
    expect(getTokenBalance).toHaveBeenCalledTimes(2);
  });

  it('USDT paid with USDC: the wallet poll stops once there is enough USDC to convert', async () => {
    const conversion = (status: PaymentConversion['status'], fromBalance: number): PaymentConversion => ({
      fromSymbol: 'USDC',
      fromTokenAddress: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
      fromTokenDecimals: 6,
      fromBalance,
      cost: 19.985028,
      status,
    });
    const usdt = (status: PaymentConversion['status'], fromBalance: number) =>
      props({ amountLabel: '20 USDT', tokenSymbol: 'USDT', tokenAddress: '0xfde4C96c8593536E31F229EA8f37b2ADa2699bb2', conversion: conversion(status, fromBalance) });
    const { rerender } = render(<PaymentActionPanel {...usdt('short', 5)} />);
    await pass(30_000);
    expect(onRefreshBalance).toHaveBeenCalledTimes(1);

    rerender(<PaymentActionPanel {...usdt('ready', 25)} />);
    onRefreshBalance.mockClear();
    await pass(5 * 60_000);
    expect(onRefreshBalance).not.toHaveBeenCalled();
  });
});

describe('what a company says ends nothing: only a read does', () => {
  it('Privy "completed": the wallet is read now and keeps being read until the money is there', async () => {
    const { rerender } = await buyByCard('completed');
    onRefreshBalance.mockClear();
    await pass(60_000);
    expect(onRefreshBalance).toHaveBeenCalledTimes(2);

    rerender(<PaymentActionPanel {...props({ balanceFloat: 20, hasInsufficientBalance: false })} />);
    onRefreshBalance.mockClear();
    await pass(5 * 60_000);
    expect(onRefreshBalance).not.toHaveBeenCalled();
  });

  it('Privy "cancelled": the wallet keeps being read', async () => {
    await buyByCard('cancelled');
    onRefreshBalance.mockClear();
    await pass(60_000);
    expect(onRefreshBalance).toHaveBeenCalledTimes(2);
  });
});

describe('after the wallet poll has run out, the buyer can start it again', () => {
  const checkMyBalance = () => screen.getAllByRole('button', { name: "I've added it: check my balance" })[0];

  it('"check my balance" reads now and polls again for another half hour', async () => {
    render(<PaymentActionPanel {...props()} />);
    await pass(35 * 60_000);
    onRefreshBalance.mockClear();
    fireEvent.click(checkMyBalance());
    expect(onRefreshBalance).toHaveBeenCalledTimes(1);
    await pass(30 * 60_000);
    expect(onRefreshBalance).toHaveBeenCalledTimes(61);
    await pass(5 * 60_000);
    expect(onRefreshBalance).toHaveBeenCalledTimes(61);
  });

  it('after a purchase, says checking has stopped instead of the timer, and the timer comes back when started again', async () => {
    await buyByCard('processing');
    await pass(30 * 60_000);
    expect(screen.queryByText(/Waiting for USDC to arrive/)).toBeNull();
    expect(
      screen.getByText("We stopped checking for your USDC after 30 minutes. Press \"I've added it: check my balance\" to check again.")
    ).toBeInTheDocument();

    fireEvent.click(checkMyBalance());
    expect(screen.queryByText(/We stopped checking/)).toBeNull();
    expect(screen.getByText('Waiting for USDC to arrive · 30:00')).toBeInTheDocument();
  });

  it('logs that the timer had stopped when the shortfall button is pressed after it ran out', async () => {
    const { reportFundingEvent } = jest.requireMock('@/lib/reportFundingEvent');
    await buyByCard('processing');
    await pass(31 * 60_000);
    fireEvent.click(screen.getByRole('button', { name: 'Add 20.00 USDC more' }));
    expect(reportFundingEvent).toHaveBeenCalledWith('add-more-pressed', expect.objectContaining({ detail: 'buy flow, checking stopped after 31:00' }));
  });
});
