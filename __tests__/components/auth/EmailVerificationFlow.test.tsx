/**
 * The email verification steps, shared by /email-verification and the pay page.
 *
 * The wallet signs a message naming the email, then the emailed link proves the mailbox. An email
 * another account already holds is refused when it is entered (dave, 4 Dec 2026): the person is
 * told so and to contact support, not shown a code.
 */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const mockApiFetch = jest.fn();
jest.mock('@/lib/apiFetch', () => ({ apiFetch: (...args: unknown[]) => mockApiFetch(...args) }));
const mockSign = jest.fn();
jest.mock('@/lib/auth/react/hooks/useWallet', () => ({ useWallet: () => ({ signMessage: mockSign }) }));

import EmailVerificationFlow from '@/components/auth/EmailVerificationFlow';

const answer = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body });

beforeEach(() => {
  mockApiFetch.mockReset();
  mockSign.mockReset();
});

function enter(email: string) {
  fireEvent.change(screen.getByLabelText('Email address'), { target: { value: email } });
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
}

describe('EmailVerificationFlow', () => {
  it('has the wallet sign the message exactly as given, then says to check the inbox', async () => {
    const onSent = jest.fn();
    mockApiFetch
      .mockResolvedValueOnce(answer(200, { status: 'awaiting_signature', message: 'Link alice@example.com\n to 0xabc' }))
      .mockResolvedValueOnce(answer(200, { email: 'a***@example.com' }));
    mockSign.mockResolvedValueOnce('0xsig');
    render(<EmailVerificationFlow onSent={onSent} />);

    enter('alice@example.com');

    expect(await screen.findByText('Check your email')).toBeInTheDocument();
    expect(mockSign).toHaveBeenCalledWith('Link alice@example.com\n to 0xabc');
    expect(mockApiFetch.mock.calls[0][0]).toBe('/api/email-verification/request');
    expect(JSON.parse(mockApiFetch.mock.calls[0][1].body)).toEqual({ email: 'alice@example.com' });
    expect(JSON.parse(mockApiFetch.mock.calls[1][1].body)).toEqual({ signature: '0xsig' });
    expect(screen.getByText(/a\*\*\*@example\.com/)).toBeInTheDocument();
    expect(onSent).toHaveBeenCalledTimes(1);
  });

  it('tells someone whose email another account holds to contact support, and asks nothing of the wallet', async () => {
    mockApiFetch.mockResolvedValueOnce(
      answer(409, { reason: 'email_in_use', error: 'Another account already has this email address.' })
    );
    const onSent = jest.fn();
    render(<EmailVerificationFlow onSent={onSent} />);

    enter('charlie@example.com');

    expect(await screen.findByText(/Another account already has this email address/)).toBeInTheDocument();
    expect(screen.getByText(/support@stabledrop\.me/)).toBeInTheDocument();
    expect(screen.queryByText(/email_in_use/)).toBeNull();
    expect(mockSign).not.toHaveBeenCalled();
    expect(onSent).not.toHaveBeenCalled();
  });

  it('goes straight to the inbox step for a verification already signed and sent', async () => {
    mockApiFetch.mockResolvedValueOnce(answer(200, { status: 'awaiting_click', emailSent: true }));
    render(<EmailVerificationFlow />);

    enter('alice@example.com');

    expect(await screen.findByText('Check your email')).toBeInTheDocument();
    expect(mockSign).not.toHaveBeenCalled();
  });

  it("says the server's own reason for any other refusal", async () => {
    mockApiFetch.mockResolvedValueOnce(answer(429, { reason: 'rate_limited', error: 'Too many requests today' }));
    render(<EmailVerificationFlow />);

    enter('alice@example.com');

    await waitFor(() => expect(screen.getByText(/Too many requests today/)).toBeInTheDocument());
  });
});
