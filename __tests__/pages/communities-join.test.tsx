/**
 * /communities/join: the form a group admin sends to get their group's link. In English, and in
 * Spanish for a reader whose browser asks for it.
 */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { I18nProvider } from '@conduit-ucpi/whitelabel-sdk';

const apiFetch = jest.fn();
jest.mock('@/lib/apiFetch', () => ({ apiFetch: (...args: unknown[]) => apiFetch(...args) }));

import JoinPage from '@/pages/communities/join';
import { communitiesJoinEn, communitiesJoinEs } from '@/config/locales/pages/communitiesJoin';

afterEach(() => {
  window.history.pushState({}, '', '/');
  apiFetch.mockReset();
});

const fill = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe('in English', () => {
  const SIGNED_UP = {
    slug: 'base-otc-traders',
    link: 'https://stabledrop.me/create/?ref=base-otc-traders',
    pinnedMessage: 'All deals in this group go through this link: https://stabledrop.me/create/?ref=base-otc-traders . Nobody here holds your money. Anyone asking you to send funds to a person or a bot is a scammer.',
    emailed: true,
  };

  it("sends the group's details and shows its link and the message to pin, each with a copy button", async () => {
    apiFetch.mockResolvedValue({ ok: true, json: async () => SIGNED_UP });
    render(<JoinPage />);
    expect(screen.getByRole('heading', { level: 1, name: "Get your group's link" })).toBeInTheDocument();

    fill(/^Group name/, 'Base OTC Traders');
    fill(/^Platform/, 'telegram');
    fill(/^Link to the group/, 't.me/baseotc');
    fill(/^Your email/, 'admin@group.example');
    fireEvent.click(screen.getByRole('button', { name: 'Send me my link' }));

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Here is your group\'s link. We have emailed you a copy.'));
    expect(screen.getByDisplayValue(SIGNED_UP.link)).toBeInTheDocument();
    expect(screen.getByDisplayValue(SIGNED_UP.pinnedMessage)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy link' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy message' })).toBeInTheDocument();
    const [path, init] = apiFetch.mock.calls[0];
    expect(path).toBe('/api/community-request');
    expect(JSON.parse(init.body)).toMatchObject({ groupName: 'Base OTC Traders', platform: 'telegram', groupLink: 'https://t.me/baseotc', contactEmail: 'admin@group.example', website: '' });
  });

  it('says so when the copy could not be emailed, and still shows the link', async () => {
    apiFetch.mockResolvedValue({ ok: true, json: async () => ({ ...SIGNED_UP, emailed: false }) });
    render(<JoinPage />);
    fill(/^Group name/, 'Base OTC Traders');
    fill(/^Platform/, 'telegram');
    fill(/^Link to the group/, 't.me/baseotc');
    fill(/^Your email/, 'admin@group.example');
    fireEvent.click(screen.getByRole('button', { name: 'Send me my link' }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('We could not email you a copy'));
    expect(screen.getByDisplayValue(SIGNED_UP.link)).toBeInTheDocument();
  });

  it('copies the link when asked', async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    apiFetch.mockResolvedValue({ ok: true, json: async () => SIGNED_UP });
    render(<JoinPage />);
    fill(/^Group name/, 'Base OTC Traders');
    fill(/^Platform/, 'telegram');
    fill(/^Link to the group/, 't.me/baseotc');
    fill(/^Your email/, 'admin@group.example');
    fireEvent.click(screen.getByRole('button', { name: 'Send me my link' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Copy link' }));
    expect(writeText).toHaveBeenCalledWith(SIGNED_UP.link);
  });

  it('never says the team will email a link', () => {
    render(<JoinPage />);
    expect(document.body.textContent).not.toMatch(/we will email|we send you/i);
  });

  it('sends nothing until the required fields are filled, and says which', async () => {
    render(<JoinPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Send me my link' }));
    expect(apiFetch).not.toHaveBeenCalled();
    expect(await screen.findByText('Enter your email address, so we can send the link.')).toBeInTheDocument();
  });

  it('shows the reason when the request could not be sent', async () => {
    apiFetch.mockResolvedValue({ ok: false, json: async () => ({ error: 'Too many requests from here. Try again in an hour, or email us.' }) });
    render(<JoinPage />);
    fill(/^Group name/, 'Base OTC Traders');
    fill(/^Platform/, 'discord');
    fill(/^Link to the group/, 'discord.gg/abc');
    fill(/^Your email/, 'admin@group.example');
    fireEvent.click(screen.getByRole('button', { name: 'Send me my link' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Too many requests from here.');
  });

  it('keeps the honeypot out of sight and out of the tab order', () => {
    const { container } = render(<JoinPage />);
    const trap = container.querySelector('input[name="website"]') as HTMLInputElement;
    expect(trap).not.toBeNull();
    expect(trap.tabIndex).toBe(-1);
    expect(trap.closest('[aria-hidden="true"]')).not.toBeNull();
  });
});

describe('in Spanish', () => {
  it('the heading and the button', async () => {
    window.history.pushState({}, '', '/?lang=es');
    render(<I18nProvider><JoinPage /></I18nProvider>);
    await waitFor(() => expect(screen.getByRole('heading', { level: 1, name: communitiesJoinEs['heading'] })).toBeInTheDocument());
    expect(screen.getByRole('button', { name: communitiesJoinEs['submit'] })).toBeInTheDocument();
    expect(screen.queryByText("Get your group's link")).toBeNull();
  });
});

describe('the catalogue', () => {
  it('has Spanish for every entry, different from the English', () => {
    (Object.keys(communitiesJoinEn) as (keyof typeof communitiesJoinEn)[]).forEach((key) => {
      expect(communitiesJoinEs[key]).toBeTruthy();
      expect(`${key}: ${communitiesJoinEs[key]}`).not.toBe(`${key}: ${communitiesJoinEn[key]}`);
    });
  });
});
