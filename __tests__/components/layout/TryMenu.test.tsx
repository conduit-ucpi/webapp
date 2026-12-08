/**
 * The "Try Stabledrop" dropdown: six choices, each to its own page, and the
 * choice logged on the way (pages/api/telemetry/try-choice).
 */
import { fireEvent, render, screen, within } from '@testing-library/react';
import TryMenu from '@/components/layout/TryMenu';

const apiFetch = jest.fn().mockResolvedValue({ ok: true });
jest.mock('@/lib/apiFetch', () => ({ apiFetch: (...args: unknown[]) => apiFetch(...args) }));

const LABELS = ['Send', 'Receive', 'Checkout', 'Dashboard', 'Liquidity', 'B2B'];

beforeEach(() => apiFetch.mockClear());

describe('TryMenu', () => {
  it('is one button, shut, until pressed', () => {
    render(<TryMenu label="Try Stabledrop" place="hero" className="btn" />);
    const button = screen.getByRole('button', { name: 'Try Stabledrop' });
    expect(button).toHaveAttribute('aria-haspopup', 'menu');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('opens six choices, in order, each to its destination', () => {
    render(<TryMenu label="Try Stabledrop" place="hero" className="btn" />);
    fireEvent.click(screen.getByRole('button', { name: 'Try Stabledrop' }));
    expect(screen.getByRole('button', { name: 'Try Stabledrop' })).toHaveAttribute('aria-expanded', 'true');
    const items = within(screen.getByRole('menu')).getAllByRole('menuitem');
    expect(items.map((i) => i.textContent)).toEqual(LABELS);
    const expected: Record<string, string> = {
      Send: '/dashboard', Receive: '/dashboard', Checkout: '/plugins',
      Dashboard: '/dashboard', Liquidity: '/liquidity', B2B: '/dashboard',
    };
    items.forEach((i) => expect(i).toHaveAttribute('href', expected[i.textContent ?? '']));
  });

  it('sends Checkout to the plugins page, and still logs it', () => {
    render(<TryMenu label="Try Stabledrop" place="hero" className="btn" />);
    fireEvent.click(screen.getByRole('button', { name: 'Try Stabledrop' }));
    const checkout = screen.getByRole('menuitem', { name: 'Checkout' });
    expect(checkout).toHaveAttribute('href', '/plugins');
    fireEvent.click(checkout);
    expect(JSON.parse(apiFetch.mock.calls[0][1].body)).toMatchObject({ choice: 'checkout' });
  });

  it('sends Liquidity to the liquidity page', () => {
    render(<TryMenu label="Try Stabledrop" place="hero" className="btn" />);
    fireEvent.click(screen.getByRole('button', { name: 'Try Stabledrop' }));
    expect(screen.getByRole('menuitem', { name: 'Liquidity' })).toHaveAttribute('href', '/liquidity');
  });

  it('logs the choice and where the menu was, without waiting for the answer', () => {
    window.history.pushState({}, '', '/pricing');
    render(<TryMenu label="Open app" place="header" className="btn" />);
    fireEvent.click(screen.getByRole('button', { name: 'Open app' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Liquidity' }));
    expect(apiFetch).toHaveBeenCalledTimes(1);
    const [url, init] = apiFetch.mock.calls[0];
    expect(url).toBe('/api/telemetry/try-choice');
    expect(init).toMatchObject({ method: 'POST', keepalive: true });
    expect(JSON.parse(init.body)).toEqual({ choice: 'liquidity', place: 'header', page: '/pricing' });
  });

  it('runs the caller\'s onChoose after a choice, so the mobile menu can close', () => {
    const onChoose = jest.fn();
    render(<TryMenu label="Open app" place="header" className="btn" onChoose={onChoose} />);
    fireEvent.click(screen.getByRole('button', { name: 'Open app' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Send' }));
    expect(onChoose).toHaveBeenCalledTimes(1);
  });

  it('shuts on Escape and on a click elsewhere', () => {
    render(<><p>elsewhere</p><TryMenu label="Try Stabledrop" place="pricing" className="btn" /></>);
    const button = screen.getByRole('button', { name: 'Try Stabledrop' });
    fireEvent.click(button);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
    fireEvent.click(button);
    fireEvent.mouseDown(screen.getByText('elsewhere'));
    expect(screen.queryByRole('menu')).toBeNull();
  });
});
