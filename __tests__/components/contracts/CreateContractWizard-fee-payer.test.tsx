/**
 * "Who pays the fee?" on /create. "Me" (the default) leaves things as they were: the typed amount
 * is the escrow amount and the fee comes out of it. "Them": the typed amount is what the seller
 * receives, and the request is made for the escrow amount the factory's quote gives, which is what
 * the buyer pays. What matters is the POST body.
 */
import { render } from '@testing-library/react';
import { screen, fireEvent, waitFor } from '@testing-library/dom';

jest.mock('next/router', () => ({ useRouter: jest.fn() }));
jest.mock('@/components/auth/ConfigProvider');
jest.mock('@/components/auth');
jest.mock('@/hooks/useSimpleEthers', () => ({
  useSimpleEthers: () => ({
    provider: null,
    isReady: true,
    getWeb3Service: jest.fn(),
    fundAndSendTransaction: jest.fn(),
    getUSDCBalance: jest.fn().mockResolvedValue('100.0'),
    getNativeBalance: jest.fn().mockResolvedValue('1.0'),
    getTokenBalance: jest.fn().mockResolvedValue('100.0'),
    getUserAddress: jest.fn().mockResolvedValue('0xSellerAddress'),
  }),
}));
jest.mock('@/hooks/useDeliveryTerms', () => ({ useDeliveryTerms: () => ({ state: 'unavailable' }) }));
jest.mock('@/components/ui/Toast', () => ({
  useToast: () => ({ showToast: jest.fn() }),
  ToastProvider: ({ children }: any) => <>{children}</>,
}));
// The factory's answers: 0.30 on 10, and 10.30 to leave the seller 10.
const mockFeeQuote = jest.fn((amount: number | null, _token?: string, basis?: string) => {
  if (amount === null) return { state: 'idle' };
  return basis === 'sellerReceives' ? { state: 'quoted', fee: 0.3, escrowAmount: '10.3' } : { state: 'quoted', fee: 0.3 };
});
jest.mock('@/hooks/useFeeQuote', () => ({
  useFeeQuote: (amount: number | null, token?: string, basis?: string) => mockFeeQuote(amount, token, basis),
}));

import { useRouter } from 'next/router';
import CreateContractWizard from '@/components/contracts/CreateContractWizard';
import { useConfig } from '@/components/auth/ConfigProvider';
import { useAuth } from '@/components/auth';

const config: any = {
  usdcContractAddress: '0x0000000000000000000000000000000000000001',
  chainId: 84532,
  rpcUrl: 'https://sepolia.base.org',
  basePath: '',
  serviceLink: 'http://localhost:3000',
  tokenSymbol: 'USDC',
  defaultTokenSymbol: 'USDC',
  usdcDetails: { symbol: 'USDC', address: '0x0000000000000000000000000000000000000001' },
};

function setUp() {
  const authenticatedFetch = jest.fn().mockResolvedValue({ ok: true, json: jest.fn().mockResolvedValue({ request_id: 'abc-123' }) });
  (useRouter as jest.Mock).mockReturnValue({
    push: jest.fn(), basePath: '', pathname: '/create', query: {}, asPath: '/create', events: { on: jest.fn(), off: jest.fn() },
  });
  (useConfig as jest.Mock).mockReturnValue({ config, isLoading: false });
  (useAuth as jest.Mock).mockReturnValue({
    user: { userId: 'u', email: 'seller@test.com', walletAddress: '0xSellerAddress', authProvider: 'web3auth' },
    isLoading: false, isConnected: true, address: '0xSellerAddress', error: null, disconnect: jest.fn(),
    getEthersProvider: jest.fn(), refreshUserData: jest.fn().mockResolvedValue(undefined), authenticatedFetch,
    hasVisitedBefore: jest.fn().mockReturnValue(false),
  });
  render(<CreateContractWizard />);
  return authenticatedFetch;
}

async function fillAndSubmit(authenticatedFetch: jest.Mock) {
  fireEvent.change(screen.getByPlaceholderText("What's this payment for?"), { target: { value: 'Logo design' } });
  fireEvent.change(screen.getByPlaceholderText('0.0000'), { target: { value: '10' } });
  fireEvent.click(screen.getByRole('button', { name: /continue/i }));
  fireEvent.click(await screen.findByRole('button', { name: /create payment request/i }));
  await waitFor(() => expect(authenticatedFetch).toHaveBeenCalled());
  return JSON.parse(authenticatedFetch.mock.calls[0][1].body);
}

describe('CreateContractWizard - who pays the fee', () => {
  beforeEach(() => jest.clearAllMocks());

  it('starts with the seller paying, and requests the amount typed', async () => {
    const authenticatedFetch = setUp();
    expect(screen.getByRole('radio', { name: 'Me' })).toHaveAttribute('aria-checked', 'true');
    const body = await fillAndSubmit(authenticatedFetch);
    expect(body.amount).toBe(10_000_000);
  });

  it('with the buyer paying, requests the escrow amount that leaves the seller what they typed', async () => {
    const authenticatedFetch = setUp();
    fireEvent.click(screen.getByRole('radio', { name: 'Them' }));
    const body = await fillAndSubmit(authenticatedFetch);
    expect(mockFeeQuote).toHaveBeenCalledWith(10, 'USDC', 'sellerReceives');
    expect(body.amount).toBe(10_300_000);
  });

  it('reviews what the buyer pays and what the seller receives', async () => {
    setUp();
    fireEvent.click(screen.getByRole('radio', { name: 'Them' }));
    fireEvent.change(screen.getByPlaceholderText("What's this payment for?"), { target: { value: 'Logo design' } });
    fireEvent.change(screen.getByPlaceholderText('0.0000'), { target: { value: '10' } });
    fireEvent.click(screen.getByRole('button', { name: /continue/i }));
    await screen.findByRole('button', { name: /create payment request/i });
    expect(screen.getAllByText(/10\.3/).length).toBeGreaterThan(0);
    expect(screen.getByText('You receive')).toBeInTheDocument();
  });

  it('cannot continue while the escrow amount is still being asked for', () => {
    mockFeeQuote.mockImplementation((amount: number | null) => (amount === null ? { state: 'idle' } : { state: 'loading' }));
    setUp();
    fireEvent.click(screen.getByRole('radio', { name: 'Them' }));
    fireEvent.change(screen.getByPlaceholderText("What's this payment for?"), { target: { value: 'Logo design' } });
    fireEvent.change(screen.getByPlaceholderText('0.0000'), { target: { value: '10' } });
    expect(screen.getByRole('button', { name: /continue/i })).toBeDisabled();
  });
});
