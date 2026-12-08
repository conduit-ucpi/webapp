/**
 * /liquidity signed out shows the same sign-in screen as /dashboard (WalletChoiceCards, through
 * SignInPrompt), not a bare "connect your wallet" button; once signed in, the marketplace itself.
 */
import { render, screen } from '@testing-library/react';
import LiquidityPage from '@/pages/liquidity';

const auth = { isLoading: false, isConnected: false };
jest.mock('@/components/auth', () => ({ useAuth: () => auth }));
jest.mock('@/hooks/useWalletAddress', () => ({ useWalletAddress: () => ({ walletAddress: '0x1111111111111111111111111111111111111111', isLoading: false }) }));
jest.mock('next/router', () => ({ useRouter: () => ({ query: {} }) }));
jest.mock('@/components/auth/WalletChoiceCards', () => function Cards() { return <div>wallet choice cards</div>; });
jest.mock('@/components/auth/ConnectWalletEmbedded', () => function Bare() { return <button type="button">Connect wallet</button>; });
jest.mock('@/components/marketplace/LiquidityExplorer', () => function Explorer() { return <div>liquidity explorer</div>; });
jest.mock('@/components/marketplace/MyOffersList', () => function Offers() { return <div>my offers</div>; });

describe('/liquidity sign-in', () => {
  it('signed out, shows the dashboard sign-in screen, not a connect-wallet button', () => {
    auth.isConnected = false;
    render(<LiquidityPage />);
    expect(screen.getByText('wallet choice cards')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Connect wallet' })).toBeNull();
    expect(screen.queryByText(/connect your wallet/i)).toBeNull();
    expect(screen.queryByText('liquidity explorer')).toBeNull();
  });

  it('signed in, goes straight into the liquidity page', () => {
    auth.isConnected = true;
    render(<LiquidityPage />);
    expect(screen.getByText('liquidity explorer')).toBeInTheDocument();
    expect(screen.queryByText('wallet choice cards')).toBeNull();
  });
});
