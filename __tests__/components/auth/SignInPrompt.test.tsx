/**
 * The one sign-in screen every signed-in-only page shows: what the page is, "Authenticate or
 * connect to continue." unless the page has its own words, why, and the same sign-in cards.
 */
import { render, screen } from '@testing-library/react';
import SignInPrompt from '@/components/auth/SignInPrompt';

jest.mock('next/router', () => ({ useRouter: () => ({ query: {} }) }));
jest.mock('@/components/auth/WalletChoiceCards', () => function Cards() { return <div>wallet choice cards</div>; });

describe('SignInPrompt', () => {
  it('says "Authenticate or connect to continue." by default, with the page and the reason', () => {
    render(<SignInPrompt eyebrow="Liquidity" body="Buy payments early." />);
    expect(screen.getByRole('heading', { level: 1, name: 'Authenticate or connect to continue.' })).toBeInTheDocument();
    expect(screen.getByText('Liquidity')).toBeInTheDocument();
    expect(screen.getByText('Buy payments early.')).toBeInTheDocument();
    expect(screen.getByText('wallet choice cards')).toBeInTheDocument();
  });

  it("takes a page's own title when it has one", () => {
    render(<SignInPrompt eyebrow="API keys" title="Sign in to manage your API keys." body="x" />);
    expect(screen.getByRole('heading', { level: 1, name: 'Sign in to manage your API keys.' })).toBeInTheDocument();
  });

  it('never asks to connect a wallet, and with no reason given shows no line under the title', () => {
    const { container } = render(<SignInPrompt eyebrow="Dashboard" />);
    expect(screen.queryByText(/connect your wallet/i)).toBeNull();
    expect(screen.queryByText(/you need to/i)).toBeNull();
    // The page's name and the title, and nothing else in words.
    expect(Array.from(container.querySelectorAll('p')).map((p) => p.textContent)).toEqual(['Dashboard']);
  });
});
