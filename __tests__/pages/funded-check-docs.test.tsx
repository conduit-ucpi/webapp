/**
 * How a merchant tells that a payment arrived, as the integrate and white-label pages teach it.
 *
 * A live, funded escrow reads `state: "OK"` in /api/results: funding is recorded as `activatedAt`
 * beside the state, and the state only moves on (DISPUTED, CLAIMED, …) later. Seen on test on
 * 7 Dec 2026: a payment funded and webhooked at once answered `state: "OK"`, `activatedAt` set.
 * The pages taught "funded when the state is ACTIVE, DISPUTED, RESOLVED, CLAIMED or COMPLETED",
 * so a merchant who copied them would have answered "not funded yet" to every live payment.
 * conduit-checkout.js (isFunded) and the WooCommerce plugin already read activatedAt first.
 */
import { render } from '@testing-library/react';

let mockPartner: { id: string; name: string; links: { support?: string } } | null = null;
jest.mock('@conduit-ucpi/whitelabel-sdk', () => ({
  ...jest.requireActual('@conduit-ucpi/whitelabel-sdk'),
  usePartnerBrand: () => mockPartner,
  useOptionalBrand: () => mockPartner,
}));
jest.mock('@/components/auth/ConfigProvider', () => ({
  useConfig: () => ({ config: { supportedTokens: [{ symbol: 'USDC' }] } }),
}));
jest.mock('@/components/ui/WalletRegistrationPrereq', () => () => null);
jest.mock('@/components/ui/Fade', () => {
  const Fade = ({ children }: { children: React.ReactNode }) => <>{children}</>;
  return Fade;
});
jest.mock('next/router', () => ({ useRouter: () => ({ pathname: '/', query: {}, asPath: '/' }) }));
jest.mock('@/lib/apiFetch', () => ({
  ...jest.requireActual('@/lib/apiFetch'),
  apiFetch: jest.fn(),
}));

import IntegratePage from '@/pages/integrate';
import WhiteLabelGuide from '@/pages/white-label';

const text = () => document.body.textContent || '';

describe('the funded check the docs teach', () => {
  it('integrate: the webhook handler clears a payment on activatedAt, then on a later state', () => {
    render(<IntegratePage />);
    expect(text()).toContain('payment.activatedAt');
    expect(text()).not.toMatch(/if \(!FUNDED_STATES\.includes\(payment\.state\)\)/);
  });

  it('integrate: the verified-data table names activatedAt, not state "ACTIVE"', () => {
    render(<IntegratePage />);
    expect(text()).toContain('activatedAt');
    expect(text()).not.toContain('state: "ACTIVE"');
  });

  it('white-label: says a payment has arrived once activatedAt is set', () => {
    render(<WhiteLabelGuide />);
    expect(text()).toMatch(/A payment has arrived when its\s+activatedAt\s+is set/);
  });
});
