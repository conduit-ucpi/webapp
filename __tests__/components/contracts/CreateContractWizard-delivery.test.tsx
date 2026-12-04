/**
 * Delivery mode on the create form: "When I mark it as delivered".
 *
 * EscrowContract treats EXPIRY_TIMESTAMP == 0 as an instant transfer: the
 * deposit pays the seller in the same transaction and raiseDispute reverts
 * (EscrowContract.sol:619, :705, :1156). The contract has always supported it,
 * but the UI control that produced the zero was removed in c14d8d1 when two
 * overlapping checkboxes were collapsed into a delivery-method choice. Nothing
 * failed: `isInstantPayment` stayed in the wizard with no setter, and the
 * submit kept sending `form.payoutTimestamp` unconditionally, so the feature
 * was dead for months without a red test.
 *
 * What makes that regression invisible is that every check but one is about
 * rendering. The assertion that matters is on the POST body — a toggle that
 * flips state but never reaches the request is exactly the failure that
 * happened, and only the wire format catches it.
 */

import { render } from '@testing-library/react';
import { screen, fireEvent, waitFor } from '@testing-library/dom';

jest.mock('next/router', () => ({
  useRouter: jest.fn(),
}));
jest.mock('@/components/auth/ConfigProvider');
jest.mock('@/components/auth');

jest.mock('@/hooks/useSimpleEthers', () => ({
  useSimpleEthers: () => ({
    provider: null,
    isReady: true,
    getWeb3Service: jest.fn(),
    fundAndSendTransaction: jest.fn().mockResolvedValue('0xtxhash'),
    getUSDCBalance: jest.fn().mockResolvedValue('100.0'),
    getNativeBalance: jest.fn().mockResolvedValue('1.0'),
    getTokenBalance: jest.fn().mockResolvedValue('100.0'),
    getUserAddress: jest.fn().mockResolvedValue('0xSellerAddress'),
  }),
}));

const mockDeliveryTerms = jest.fn();
jest.mock('@/hooks/useDeliveryTerms', () => ({
  useDeliveryTerms: () => mockDeliveryTerms(),
}));

jest.mock('@/components/ui/Toast', () => ({
  useToast: () => ({ showToast: jest.fn() }),
  ToastProvider: ({ children }: any) => <>{children}</>,
}));

import { useRouter } from 'next/router';
import CreateContractWizard from '@/components/contracts/CreateContractWizard';
import { useConfig } from '@/components/auth/ConfigProvider';
import { useAuth } from '@/components/auth';

const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;
const mockUseConfig = useConfig as jest.MockedFunction<typeof useConfig>;
const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe('CreateContractWizard - delivery mode', () => {
  const mockConfig: any = {
    usdcContractAddress: '0x0000000000000000000000000000000000000001',
    chainId: 84532,
    rpcUrl: 'https://sepolia.base.org',
    minGasWei: '5',
    basePath: '',
    explorerBaseUrl: 'https://sepolia.basescan.org',
    serviceLink: 'http://localhost:3000',
    tokenSymbol: 'USDC',
    defaultTokenSymbol: 'USDC',
    usdcDetails: { symbol: 'USDC', address: '0x0000000000000000000000000000000000000001' },
  };

  const buildAuth = (authenticatedFetch: any) => ({
    user: {
      userId: 'test-user-id',
      email: 'seller@test.com',
      walletAddress: '0xSellerAddress',
      authProvider: 'web3auth' as const,
    },
    isLoading: false,
    isConnected: true,
    address: '0xSellerAddress',
    error: null,
    disconnect: jest.fn(),
    getEthersProvider: jest.fn(),
    refreshUserData: jest.fn().mockResolvedValue(undefined),
    authenticatedFetch,
    hasVisitedBefore: jest.fn().mockReturnValue(false),
  });

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseRouter.mockReturnValue({
      push: jest.fn(),
      basePath: '',
      pathname: '/create',
      query: {},
      asPath: '/create',
      events: { on: jest.fn(), off: jest.fn() },
    } as any);
    mockUseConfig.mockReturnValue({ config: mockConfig, isLoading: false } as any);
    // The contract's own figures, as chainservice reads them: 72 hours and 100 days.
    mockDeliveryTerms.mockReturnValue({ state: 'read', minDisputeWindowSeconds: 259_200, minBackstopSeconds: 8_640_000 });
  });

  const okFetch = () =>
    jest.fn().mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({ request_id: 'abc-123' }),
    });

  const dateInput = () => document.querySelector('input[type="datetime-local"]');

  /** Fill the single form screen, then walk through review to submit. */
  const fillAndSubmit = async () => {
    fireEvent.change(screen.getByPlaceholderText("What's this payment for?"), {
      target: { value: 'Test payment description' },
    });
    // The token field, not the fiat one beside it: the fiat input converts via
    // a live rate, which does not resolve under jsdom.
    fireEvent.change(screen.getByPlaceholderText('0.0000'), { target: { value: '10.00' } });

    fireEvent.click(screen.getByRole('button', { name: /continue/i }));

    let submitButton: HTMLElement;
    await waitFor(() => {
      submitButton = screen.getByRole('button', { name: /create payment request/i });
      expect(submitButton).toBeInTheDocument();
    });
    fireEvent.click(submitButton!);
  };

  const postedBody = async (authenticatedFetch: jest.Mock) => {
    await waitFor(() => expect(authenticatedFetch).toHaveBeenCalled());
    const [, options] = authenticatedFetch.mock.calls[0];
    return JSON.parse(options.body);
  };

  const delivery = () => screen.getByRole('radio', { name: 'When I mark it as delivered' });

  describe('the control itself', () => {
    it('is offered beside a date and instantly', () => {
      mockUseAuth.mockReturnValue(buildAuth(okFetch()) as any);
      render(<CreateContractWizard />);

      expect(delivery()).toHaveAttribute('aria-checked', 'false');
      expect(screen.getByRole('radio', { name: 'On a date' })).toHaveAttribute('aria-checked', 'true');
      expect(screen.getByRole('radio', { name: 'Instantly' })).toBeInTheDocument();
    });

    it("replaces the date with what happens, in the contract's own figures", () => {
      mockUseAuth.mockReturnValue(buildAuth(okFetch()) as any);
      render(<CreateContractWizard />);

      fireEvent.click(delivery());

      // Nobody picks the backstop in delivery mode, so no date field is offered.
      expect(dateInput()).not.toBeInTheDocument();
      expect(screen.getByText('Held until a fixed time after you mark it as delivered')).toBeInTheDocument();
      expect(screen.getByText(/paid to you 72 hours after you mark it/)).toBeInTheDocument();
      expect(screen.getByText(/at any time from when they pay until then/)).toBeInTheDocument();
      expect(screen.getByText(/paid to you 100 days after the buyer opens the payment link/)).toBeInTheDocument();
    });

    it('says the buyer must have an email address', () => {
      mockUseAuth.mockReturnValue(buildAuth(okFetch()) as any);
      render(<CreateContractWizard />);

      fireEvent.click(delivery());

      expect(screen.getByText(/The buyer will need an email address/)).toBeInTheDocument();
    });

    it("says so, and states no figure, when the contract's limits cannot be read", () => {
      mockDeliveryTerms.mockReturnValue({ state: 'unavailable' });
      mockUseAuth.mockReturnValue(buildAuth(okFetch()) as any);
      render(<CreateContractWizard />);

      fireEvent.click(delivery());

      expect(screen.getByText(/could not be read just now/)).toBeInTheDocument();
      expect(screen.queryByText(/72 hours/)).toBeNull();
    });
  });

  describe('what reaches the API', () => {
    it("posts no payout date and the contract's minimum window", async () => {
      const authenticatedFetch = okFetch();
      mockUseAuth.mockReturnValue(buildAuth(authenticatedFetch) as any);
      render(<CreateContractWizard />);

      fireEvent.click(delivery());
      await fillAndSubmit();

      const body = await postedBody(authenticatedFetch);
      expect(body.expiry_timestamp).toBe(0);
      expect(body.delivery_dispute_window).toBe(259_200);
    });

    it('posts no delivery window for a payment released on a date', async () => {
      const authenticatedFetch = okFetch();
      mockUseAuth.mockReturnValue(buildAuth(authenticatedFetch) as any);
      render(<CreateContractWizard />);

      await fillAndSubmit();

      const body = await postedBody(authenticatedFetch);
      expect(body.delivery_dispute_window).toBe(0);
      expect(body.expiry_timestamp).toBeGreaterThan(0);
    });

    it('posts no delivery window for an instant payment', async () => {
      const authenticatedFetch = okFetch();
      mockUseAuth.mockReturnValue(buildAuth(authenticatedFetch) as any);
      render(<CreateContractWizard />);

      fireEvent.click(delivery());
      fireEvent.click(screen.getByRole('radio', { name: 'Instantly' }));
      await fillAndSubmit();

      const body = await postedBody(authenticatedFetch);
      expect(body.expiry_timestamp).toBe(0);
      expect(body.delivery_dispute_window).toBe(0);
    });

    it("cannot be submitted while the contract's limits are unknown", async () => {
      mockDeliveryTerms.mockReturnValue({ state: 'unavailable' });
      const authenticatedFetch = okFetch();
      mockUseAuth.mockReturnValue(buildAuth(authenticatedFetch) as any);
      render(<CreateContractWizard />);

      fireEvent.click(delivery());
      fireEvent.change(screen.getByPlaceholderText("What's this payment for?"), { target: { value: 'Test payment description' } });
      fireEvent.change(screen.getByPlaceholderText('0.0000'), { target: { value: '10.00' } });
      fireEvent.click(screen.getByRole('button', { name: /continue/i }));

      expect(screen.queryByRole('button', { name: /create payment request/i })).toBeNull();
      expect(authenticatedFetch).not.toHaveBeenCalled();
    });
  });

  describe('the review', () => {
    it('says the payment is held until it is marked, and when it is paid if never marked', async () => {
      mockUseAuth.mockReturnValue(buildAuth(okFetch()) as any);
      render(<CreateContractWizard />);

      fireEvent.click(delivery());
      fireEvent.change(screen.getByPlaceholderText("What's this payment for?"), { target: { value: 'Test payment description' } });
      fireEvent.change(screen.getByPlaceholderText('0.0000'), { target: { value: '10.00' } });
      fireEvent.click(screen.getByRole('button', { name: /continue/i }));

      await waitFor(() => expect(screen.getByText('Held until')).toBeInTheDocument());
      expect(screen.getByText('72 hours after the seller marks it as delivered')).toBeInTheDocument();
      expect(screen.getByText('From payment until 72 hours after the seller marks it as delivered')).toBeInTheDocument();
      expect(screen.getByText('Paid to the seller 100 days after the buyer opens the payment link, unless a dispute is raised first')).toBeInTheDocument();
    });
  });
});
