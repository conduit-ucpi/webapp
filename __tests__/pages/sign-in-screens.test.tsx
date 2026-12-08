/**
 * Every page that needs a signed-in visitor asks in the same way: the shared sign-in screen
 * (components/auth/SignInPrompt), never a bare connect-wallet button or a "you need to" line.
 */
import { render, screen } from '@testing-library/react';

jest.mock('next/router', () => ({
  useRouter: () => ({ query: {}, pathname: '/', asPath: '/', push: jest.fn(), replace: jest.fn(), isReady: true, events: { on: jest.fn(), off: jest.fn() } }),
}));
jest.mock('@/components/auth', () => ({
  useAuth: () => ({ user: null, isLoading: false, isConnected: false, disconnect: jest.fn(), state: {} }),
}));
jest.mock('@/components/auth/ConfigProvider', () => ({ useConfig: () => ({ config: { projectsLive: true, emailVerificationLive: true } }) }));
jest.mock('@/hooks/useWalletAddress', () => ({ useWalletAddress: () => ({ walletAddress: null, isLoading: false }) }));
jest.mock('@/components/auth/SignInPrompt', () => function Shared(props: { eyebrow: string }) {
  return <div>shared sign-in: {props.eyebrow}</div>;
});
jest.mock('@/components/auth/ConnectWalletEmbedded', () => function Bare() { return <button type="button">bare connect button</button>; });

const PAGES: Array<[string, () => Promise<{ default: React.ComponentType }>]> = [
  ['/dashboard', () => import('@/pages/dashboard')],
  ['/liquidity', () => import('@/pages/liquidity')],
  ['/offers', () => import('@/pages/offers')],
  ['/email-verification', () => import('@/pages/email-verification')],
  ['/sd-reporting', () => import('@/pages/sd-reporting')],
  ['/admin', () => import('@/pages/admin')],
  ['/admin/email', () => import('@/pages/admin/email')],
  ['/projects', () => import('@/pages/projects/index')],
  ['/projects/create', () => import('@/pages/projects/create')],
  ['/projects/[groupId]', () => import('@/pages/projects/[groupId]')],
];

describe('signed out, every signed-in-only page shows the shared sign-in screen', () => {
  it.each(PAGES)('%s', async (_path, load) => {
    const { default: Page } = await load();
    render(<Page />);
    expect(screen.getByText(/^shared sign-in:/)).toBeInTheDocument();
    expect(screen.queryByText('bare connect button')).toBeNull();
    expect(screen.queryByText(/you need to/i)).toBeNull();
  });
});
