/**
 * /contract-pay: a thin wrapper over /pay. It finds the request, says when it cannot be paid, and
 * hands PayPage the stored terms — exactly, since they are the escrow's address.
 */
import { render, screen } from '@testing-library/react';

const mockRouter = { isReady: true, query: { contractId: 'req-1' } as Record<string, string>, push: jest.fn(), replace: jest.fn() };
jest.mock('next/router', () => ({ useRouter: () => mockRouter }));
jest.mock('next/head', () => ({ __esModule: true, default: () => null }));
jest.mock('@/components/auth/ConfigProvider');
jest.mock('@/components/auth');
jest.mock('@/hooks/usePayableContract');
jest.mock('@/lib/reportPaymentLinkOpened');
jest.mock('@/components/contracts/PaymentRequestIntro', () => function PaymentRequestIntro() {
  return <div data-testid="intro" />;
});
jest.mock('@/hooks/useRequestPreview');
jest.mock('@/hooks/useFeeQuote', () => ({ useFeeQuote: () => ({ state: 'quoted', fee: 0.1 }) }));
jest.mock('@/components/auth/WalletChoiceCards', () => function WalletChoiceCards() {
  return <div data-testid="sign-in" />;
});
const payPage = jest.fn((_props: any) => <div data-testid="pay-page" />);
jest.mock('@/pages/PayPage', () => ({ __esModule: true, default: (props: any) => payPage(props) }));

import ContractPay from '@/pages/ContractPayPage';
import { useConfig } from '@/components/auth/ConfigProvider';
import { useAuth } from '@/components/auth';
import { usePayableContract } from '@/hooks/usePayableContract';
import { reportPaymentLinkOpened } from '@/lib/reportPaymentLinkOpened';
import { useRequestPreview } from '@/hooks/useRequestPreview';

const USDC = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
const contract = (overrides: Record<string, unknown> = {}) => ({
  id: 'req-1',
  sellerAddress: '0x742d35cc6634c0532925a3b844bc9e7595f0beb0',
  sellerEmail: 'seller@example.com',
  amount: 12_500_000,
  currency: 'microUSDC',
  currencySymbol: 'USDC',
  expiryTimestamp: 1900000000,
  description: 'Logo design',
  ...overrides,
});
const loaded = (value: unknown, error: string | null = null) =>
  (usePayableContract as jest.Mock).mockReturnValue({ contract: value, isLoadingContract: false, contractError: error });

beforeEach(() => {
  jest.clearAllMocks();
  (useConfig as jest.Mock).mockReturnValue({
    config: { chainId: 8453, supportedTokens: [{ symbol: 'USDC', address: USDC, decimals: 6 }] },
  });
  (useAuth as jest.Mock).mockReturnValue({ isLoading: false, isConnected: true, address: '0xb', authenticatedFetch: jest.fn() });
  (useRequestPreview as jest.Mock).mockReturnValue('none');
});

describe('recording that the link was opened', () => {
  const realQuery = mockRouter.query;
  afterEach(() => {
    mockRouter.query = realQuery;
    mockRouter.isReady = true;
  });

  it('records it for a visitor who has not signed in, once across re-renders', () => {
    (useAuth as jest.Mock).mockReturnValue({ isLoading: false, isConnected: false, address: null, authenticatedFetch: jest.fn() });
    loaded(null);

    const { rerender } = render(<ContractPay />);
    rerender(<ContractPay />);

    expect(reportPaymentLinkOpened).toHaveBeenCalledTimes(1);
    expect(reportPaymentLinkOpened).toHaveBeenCalledWith('req-1');
  });

  it('records it for a signed-in visitor', () => {
    loaded(contract());
    render(<ContractPay />);
    expect(reportPaymentLinkOpened).toHaveBeenCalledWith('req-1');
  });

  it('waits for the router, which has no query on the first render of a static page', () => {
    mockRouter.isReady = false;
    mockRouter.query = {};
    loaded(null);
    render(<ContractPay />);
    expect(reportPaymentLinkOpened).not.toHaveBeenCalled();
  });

  it.each<Record<string, string>>([{ resuming: '1' }, { method: 'qr' }])('does not count coming back from the onramp (%j)', (extra) => {
    mockRouter.query = { contractId: 'req-1', ...extra };
    loaded(contract());
    render(<ContractPay />);
    expect(reportPaymentLinkOpened).not.toHaveBeenCalled();
  });
});

it('hands PayPage the stored terms, the amount exactly as stored', () => {
  loaded(contract({ arbiterAddress: '0x1111111111111111111111111111111111111111' }));
  render(<ContractPay />);

  const { request } = payPage.mock.calls[0][0];
  expect(request).toMatchObject({
    id: 'req-1',
    sellerLabel: 'seller@example.com',
    terms: {
      seller: '0x742d35cc6634c0532925a3b844bc9e7595f0beb0',
      amount: '12.5',
      amountBaseUnits: 12_500_000,
      description: 'Logo design',
      expiryTimestamp: 1900000000,
      tokenSymbol: 'USDC',
      arbiter: '0x1111111111111111111111111111111111111111',
    },
  });
});

it("does not name a seller by contractservice's placeholder email", () => {
  loaded(contract({ sellerEmail: 'createdempty@conduit-ucpi.com' }));
  render(<ContractPay />);
  expect(payPage.mock.calls[0][0].request.sellerLabel).toBeUndefined();
});

it('says an expired request has expired, rather than that it does not exist', () => {
  loaded(null, 'This payment request has expired.');
  render(<ContractPay />);
  expect(screen.getByText('Payment Request Expired')).toBeInTheDocument();
  expect(payPage).not.toHaveBeenCalled();
});

it('says a missing request is missing', () => {
  loaded(null, 'Failed to fetch contract');
  render(<ContractPay />);
  expect(screen.getByText('Payment Request Not Found')).toBeInTheDocument();
});

it('shows a signed-out visitor the intro before anything else', () => {
  (useAuth as jest.Mock).mockReturnValue({ isLoading: false, isConnected: false, address: null });
  loaded(null);
  render(<ContractPay />);
  expect(screen.getByTestId('intro')).toBeInTheDocument();
});

describe('the details before sign-in (an unclaimed request, previewed publicly)', () => {
  const preview = {
    id: 'req-1',
    amount: 12_500_000,
    currencySymbol: 'USDC',
    description: 'Logo design',
    expiryTimestamp: 1900000000,
    deliveryDisputeWindow: 0,
    sellerAddress: '0x742d35cc6634c0532925a3b844bc9e7595f0beb0',
    sellerEmail: 'se***@example.com',
  };
  const signedOut = () =>
    (useAuth as jest.Mock).mockReturnValue({ isLoading: false, isConnected: false, address: null, authenticatedFetch: jest.fn() });

  it('opens on the details with the sign-in under them, and no intro', () => {
    signedOut();
    loaded(null);
    (useRequestPreview as jest.Mock).mockReturnValue(preview);
    render(<ContractPay />);
    expect(screen.getByText('Logo design')).toBeInTheDocument();
    expect(screen.getByText('se***@example.com')).toBeInTheDocument();
    expect(screen.getAllByText(/12\.5/).length).toBeGreaterThan(0);
    expect(screen.getByTestId('sign-in')).toBeInTheDocument();
    expect(screen.queryByTestId('intro')).not.toBeInTheDocument();
    expect(payPage).not.toHaveBeenCalled();
  });

  it('asks for the preview only while signed out', () => {
    signedOut();
    loaded(null);
    render(<ContractPay />);
    expect(useRequestPreview).toHaveBeenLastCalledWith('req-1', true);
  });

  it('shows neither the intro nor any details while the preview is being read', () => {
    signedOut();
    loaded(null);
    (useRequestPreview as jest.Mock).mockReturnValue('loading');
    render(<ContractPay />);
    expect(screen.queryByTestId('intro')).not.toBeInTheDocument();
    expect(screen.queryByTestId('sign-in')).not.toBeInTheDocument();
    expect(screen.getByText('Loading payment request...')).toBeInTheDocument();
  });

  it('keeps the intro for a request with no preview (claimed, or a named buyer)', () => {
    signedOut();
    loaded(null);
    render(<ContractPay />);
    expect(screen.getByTestId('intro')).toBeInTheDocument();
  });

  it('keeps the same details on screen once signed in, while the request is read', () => {
    (usePayableContract as jest.Mock).mockReturnValue({ contract: null, isLoadingContract: true, contractError: null });
    (useRequestPreview as jest.Mock).mockReturnValue(preview);
    render(<ContractPay />);
    expect(screen.getByText('Logo design')).toBeInTheDocument();
    expect(screen.getByText('Setting up your payment…')).toBeInTheDocument();
    expect(screen.queryByTestId('sign-in')).not.toBeInTheDocument();
  });

  it('hands over to PayPage, with the seller named in full, once the request is read', () => {
    loaded(contract());
    (useRequestPreview as jest.Mock).mockReturnValue(preview);
    render(<ContractPay />);
    expect(payPage.mock.calls[0][0].request.sellerLabel).toBe('seller@example.com');
  });
});
