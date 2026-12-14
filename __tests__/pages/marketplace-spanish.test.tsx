/**
 * /liquidity and /offers in Spanish (14 Dec 2026). Their English, and that of the marketplace
 * components they draw, was written straight into the TSX, so a Spanish reader got English
 * whatever the rest of the site said. The words are now in config/locales/pages/marketplace.ts;
 * the English must be what it was.
 */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { I18nProvider } from '@conduit-ucpi/whitelabel-sdk';
import {
  marketplaceEn,
  marketplaceEs,
  offerStatusText,
  reconciledText,
} from '@/config/locales/pages/marketplace';

// next/head renders nothing in jsdom: draw its children, which React then lifts into <head>.
jest.mock('next/head', () => ({ __esModule: true, default: ({ children }: any) => <div data-testid="head">{children}</div> }));
jest.mock('next/router', () => ({ useRouter: () => ({ query: {} }) }));

const WALLET = '0x1111111111111111111111111111111111111111';
const ESCROW = '0x2222222222222222222222222222222222222222';
const VAULT = '0x3333333333333333333333333333333333333333';
const IN_TEN_DAYS = Math.floor(Date.now() / 1000) + 10 * 86_400 - 60;

jest.mock('@/components/auth', () => ({
  useAuth: () => ({ user: { email: 'seller@example.com' }, isLoading: false, isConnected: true }),
}));
jest.mock('@/hooks/useWalletAddress', () => ({ useWalletAddress: () => ({ walletAddress: WALLET, isLoading: false }) }));
jest.mock('@/components/auth/ConfigProvider', () => ({
  useConfig: () => ({ config: { tokenSymbol: 'USDC', chainId: 8453 } }),
}));
jest.mock('@/hooks/useEscrowReads', () => ({
  usePayoutAmounts: () => ({ payouts: {} }),
  useEscrowMaturities: () => ({ maturities: {} }),
}));
jest.mock('@/lib/rpc/RpcClient', () => ({ sharedRpcClient: jest.fn() }));
jest.mock('@/hooks/useMarketplaceActions', () => ({
  useMarketplaceActions: () => ({
    createOfferVault: jest.fn(),
    withdrawOffer: jest.fn(),
    releaseHoldback: jest.fn(),
    openFundedOffer: jest.fn(),
    approveRecipientTransfer: jest.fn(),
    acceptOffer: jest.fn(),
    rejectOffer: jest.fn(),
  }),
}));
jest.mock('@/components/marketplace/OfferFundingPanel', () => function Funding() { return <div>funding panel</div>; });

const anOffer = (overrides = {}) => ({
  vaultAddress: VAULT,
  escrowContract: ESCROW,
  lp: '0x4444444444444444444444444444444444444444',
  seller: WALLET,
  token: '0x5555555555555555555555555555555555555555',
  offerAmount: '90000000',
  netAmount: '79100000',
  fee: '900000',
  holdback: '10000000',
  offerExpiry: Math.floor(Date.now() / 1000) + 7200,
  status: 'OPEN',
  expired: false,
  escrowSold: false,
  ...overrides,
});

const lpOffers = jest.fn();
jest.mock('@/hooks/useMarketplaceData', () => ({
  useSellableEscrows: () => ({
    data: {
      escrows: [{
        escrowContract: '0x2222222222222222222222222222222222222222',
        amount: '100000000',
        maturity: Math.floor(Date.now() / 1000) + 10 * 86_400 - 60,
        openOffers: 2,
        currencySymbol: 'USDC',
        previouslySold: true,
        buyer: '0x6666666666666666666666666666666666666666',
        seller: '0x7777777777777777777777777777777777777777',
        token: '0x5555555555555555555555555555555555555555',
      }],
      unreadable: 1,
    },
    loading: false,
    error: null,
    refetch: jest.fn(),
  }),
  useLpOffers: () => lpOffers(),
  useOfferBook: () => ({ data: { offers: [anOffer()], lastReconciledAt: null }, loading: false, error: null, refetch: jest.fn() }),
  useRefreshFromChain: () => ({ refresh: jest.fn(), refreshing: false, lastResult: null, error: null }),
}));
jest.mock('@/hooks/useCombinedContracts', () => ({
  useCombinedContracts: () => ({
    contracts: [{
      contractAddress: '0x2222222222222222222222222222222222222222',
      funded: true,
      expiryTimestamp: Math.floor(Date.now() / 1000) + 10 * 86_400 - 60,
      sellerAddress: '0x1111111111111111111111111111111111111111',
      amount: 100000000,
    }],
    isLoading: false,
    refetch: jest.fn(),
  }),
}));

import LiquidityPage from '@/pages/liquidity';
import OffersPage from '@/pages/offers';

beforeEach(() => {
  lpOffers.mockReturnValue({
    data: [anOffer({ status: 'REJECTED' }), anOffer({ vaultAddress: '0x8888888888888888888888888888888888888888', status: 'ACCEPTED' })],
    loading: false,
    error: null,
    refetch: jest.fn(),
  });
});
afterEach(() => window.history.pushState({}, '', '/'));

/** No English value of the catalogue is left on the page (short words that sit inside others apart). */
const expectNoEnglish = (text: string) =>
  (Object.keys(marketplaceEn) as (keyof typeof marketplaceEn)[])
    .filter((key) => marketplaceEn[key] !== marketplaceEs[key] && !marketplaceEn[key].includes('{') && marketplaceEn[key].length > 8)
    .forEach((key) => expect(text).not.toContain(marketplaceEn[key]));

describe('/liquidity in Spanish', () => {
  it('shows the page, the list of payments and the offer form in Spanish', async () => {
    window.history.pushState({}, '', '/?lang=es');
    const { container } = render(<I18nProvider><LiquidityPage /></I18nProvider>);
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Liquidez'));

    expect(document.querySelector('title')).toHaveTextContent(marketplaceEs['liquidity.seo.title']);
    expect(screen.getByText('Compra un pago retenido con descuento y cóbralo completo al vencimiento.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pagos en venta' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tus ofertas' })).toBeInTheDocument();
    expect(screen.getByText('Pagos abiertos a ofertas')).toBeInTheDocument();
    expect(screen.getByText('Vencimiento promedio')).toBeInTheDocument();
    expect(screen.getByText('Vence en')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '30 días' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Dirección del contrato o descripción')).toBeInTheDocument();
    expect(screen.getByText('Pago protegido')).toBeInTheDocument();
    expect(screen.getByText('Vendido antes: lleva una reserva')).toBeInTheDocument();
    expect(screen.getByText(/1 pago protegido, así que no se muestra/)).toBeInTheDocument();

    expect(screen.queryByText('Liquidity')).toBeNull();
    expect(screen.queryByText('Payments for sale')).toBeNull();
    expect(screen.queryByText('Matures within')).toBeNull();
    expect(screen.queryByText('Protected payment')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Make offer' })).toBeNull();
    expectNoEnglish(container.textContent || '');

    fireEvent.click(screen.getByRole('button', { name: 'Ofertar' }));
    expect(screen.getByRole('heading', { name: 'Oferta por este pago' })).toBeInTheDocument();
    expect(screen.getByLabelText('Tu tasa de descuento (%)')).toBeInTheDocument();
    expect(screen.getByLabelText('Reserva (% del flujo de fondos)')).toBeInTheDocument();
    expect(screen.getByText('Depositas ahora')).toBeInTheDocument();
    expect(screen.getByText(/Faltan 10 días para el vencimiento/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Hacer esta oferta' })).toBeInTheDocument();
    expect(screen.queryByText('You deposit now')).toBeNull();
    expectNoEnglish(container.textContent || '');
  });

  it('shows the visitor\'s own offers in Spanish, the state of each included', async () => {
    window.history.pushState({}, '', '/?lang=es');
    const { container } = render(<I18nProvider><LiquidityPage /></I18nProvider>);
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Liquidez'));
    fireEvent.click(screen.getByRole('button', { name: 'Tus ofertas' }));

    expect(screen.getByRole('heading', { name: 'Tus ofertas' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Buscar actualizaciones' })).toBeInTheDocument();
    expect(screen.getByText(/Rechazada: retira/)).toBeInTheDocument();
    expect(screen.getByText(/Aceptada/)).toBeInTheDocument();
    expect(screen.getByText(/USDC pagados/)).toBeInTheDocument();
    expect(screen.getByText(/USDC ofrecidos/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retirar tu capital' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Liberar la reserva' })).toBeInTheDocument();
    expect(screen.getByText(/El vendedor rechazó esta oferta/)).toBeInTheDocument();
    expect(screen.queryByText(/Declined — withdraw/)).toBeNull();
    expect(screen.queryByText(/USDC offered/)).toBeNull();
    expectNoEnglish(container.textContent || '');
  });
});

describe('/offers in Spanish', () => {
  it('shows the page, the offers on each payment and their details in Spanish', async () => {
    window.history.pushState({}, '', '/?lang=es');
    const { container } = render(<I18nProvider><OffersPage /></I18nProvider>);
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Tus pagos'));

    expect(document.querySelector('title')).toHaveTextContent(marketplaceEs['offers.seo.title']);
    expect(screen.getByText('Se te debe')).toBeInTheDocument();
    expect(screen.getByText('En 1 pago')).toBeInTheDocument();
    expect(screen.getByText('Pago protegido')).toBeInTheDocument();
    expect(screen.getByText(/faltan 10 días/)).toBeInTheDocument();
    expect(screen.getByText('Nunca comprobado contra la cadena')).toBeInTheDocument();
    expect(screen.getByText(/^Recibe/)).toHaveTextContent(/Recibe \$79\.1\d* USDC hoy/);
    expect(screen.getByText(/La oferta caduca en 2 h/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Rechazar' })).toBeInTheDocument();

    expect(screen.queryByText('Your payments')).toBeNull();
    expect(screen.queryByText('Owed to you')).toBeNull();
    expect(screen.queryByText('Never checked against the chain')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Accept' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Aceptar' }));
    expect(screen.getByRole('heading', { name: '¿Aceptar esta oferta?' })).toBeInTheDocument();
    expect(screen.getByText('Comisión de la plataforma')).toBeInTheDocument();
    expect(screen.getByText('Recibes ahora')).toBeInTheDocument();
    expect(screen.getByText(/Aceptar requiere dos firmas/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirmar: cobra ahora' })).toBeInTheDocument();
    expectNoEnglish(container.textContent || '');

    fireEvent.click(screen.getByRole('button', { name: 'Ver detalles' }));
    await waitFor(() => expect(screen.getByText('Hay una oferta para comprar este pago')).toBeInTheDocument());
    expect(screen.getByText('Detalles de la oferta')).toBeInTheDocument();
    expect(screen.getByText('Si esperas')).toBeInTheDocument();
    expect(screen.getByText('Si aceptas')).toBeInTheDocument();
    expect(screen.getByText('Comisión del mercado')).toBeInTheDocument();
    expect(screen.getByText('Lo que te cuesta')).toBeInTheDocument();
    expect(screen.queryByText('If you wait')).toBeNull();
    expect(screen.queryByText('Marketplace fee')).toBeNull();
    expectNoEnglish(document.body.textContent || '');
  });
});

describe('in English, as before', () => {
  it('/liquidity is unchanged', () => {
    render(<LiquidityPage />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Liquidity');
    expect(document.querySelector('title')).toHaveTextContent('Liquidity — buy payments early');
    expect(screen.getByText('Buy a locked payment at a discount and collect it in full at maturity.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Payments for sale' })).toBeInTheDocument();
    expect(screen.getByText('1 protected payment could not be read from the chain and is not shown. This list is incomplete, not empty.')).toBeInTheDocument();
    expect(screen.getByText('Previously sold — carries a residual')).toBeInTheDocument();
    expect(screen.getByText('USDC before fees')).toBeInTheDocument();
    // The average maturity and the one payment's own.
    expect(screen.getAllByText('10 days')).toHaveLength(2);
    expect(screen.getByRole('button', { name: '30 days' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Make offer' }));
    expect(screen.getByRole('heading', { name: 'Offer on this payment' })).toBeInTheDocument();
    expect(screen.getByText('10 days to maturity — and that is your risk window')).toBeInTheDocument();
    expect(screen.getByText('Your discount (1.5%)')).toBeInTheDocument();
    expect(screen.getByText('over 10 days')).toBeInTheDocument();
    expect(screen.getByText('This protected payment already carries a residual from an earlier sale, and a payment can hold only one. You cannot set another.')).toBeInTheDocument();
  });

  it('/offers is unchanged', () => {
    render(<OffersPage />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Your payments');
    expect(document.querySelector('title')).toHaveTextContent('Your payments — get paid early');
    expect(screen.getByText('Payments owed to you that are still locked — and any offers to pay you early.')).toBeInTheDocument();
    expect(screen.getByText('Across 1 payment')).toBeInTheDocument();
    expect(screen.getByText(/^Matures .* · 10 days away$/)).toBeInTheDocument();
    expect(screen.getByText('locked in the payment contract, before the platform fee')).toBeInTheDocument();
    expect(screen.getByText('Never checked against the chain')).toBeInTheDocument();
    expect(screen.getByText(/^Get/)).toHaveTextContent(/^Get \$79\.1\d* USDC today$/);
    expect(screen.getByText('Offer lapses in 2h')).toBeInTheDocument();
    expect(screen.getByText(/^Instead of waiting until .* for \$100\.\d* USDC — you give up \$20\.9\d* USDC$/)).toBeInTheDocument();
  });
});

describe('labels that come from the SDK in English', () => {
  const es = ((key: keyof typeof marketplaceEn, vars?: Record<string, string | number>) =>
    marketplaceEs[key].replace(/\{(\w+)\}/g, (_, name) => String(vars?.[name]))) as any;

  it('puts every offer state into Spanish, and leaves one it does not know alone', () => {
    expect(offerStatusText(es, 'Standing')).toBe('Vigente');
    expect(offerStatusText(es, 'Lapsed — withdraw')).toBe('Caducada: retira');
    expect(offerStatusText(es, 'Deposit received — open it')).toBe('Depósito recibido: ábrela');
    expect(offerStatusText(es, 'Residual released')).toBe('Reserva liberada');
    expect(offerStatusText(es, 'SOMETHING_NEW')).toBe('SOMETHING_NEW');
  });

  it('puts "checked against the chain" into Spanish, with its figure', () => {
    expect(reconciledText(es, 'Never checked against the chain')).toBe('Nunca comprobado contra la cadena');
    expect(reconciledText(es, 'Checked against the chain just now')).toBe('Comprobado contra la cadena hace un momento');
    expect(reconciledText(es, 'Checked against the chain 12 min ago')).toBe('Comprobado contra la cadena hace 12 min');
    expect(reconciledText(es, 'Checked against the chain 3h ago')).toBe('Comprobado contra la cadena hace 3 h');
    expect(reconciledText(es, 'Checked against the chain 2d ago')).toBe('Comprobado contra la cadena hace 2 d');
    expect(reconciledText(es, 'Something else')).toBe('Something else');
  });
});

describe('the catalogue', () => {
  it('has Spanish for every entry, in the house voice', () => {
    (Object.keys(marketplaceEn) as (keyof typeof marketplaceEn)[]).forEach((key) => {
      expect(marketplaceEs[key]).toBeTruthy();
      expect(marketplaceEs[key]).not.toBe(marketplaceEn[key]);
      expect(marketplaceEs[key]).not.toMatch(/\b(cartera|usted|escrow|depósito en garantía|árbitro|desempate|anónimo|trustless|sin KYC)\b/i);
      // The same blanks in both languages.
      expect((marketplaceEs[key].match(/\{\w+\}/g) || []).sort()).toEqual((marketplaceEn[key].match(/\{\w+\}/g) || []).sort());
    });
  });
});
