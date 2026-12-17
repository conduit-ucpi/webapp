import { fireEvent, render, screen, waitFor } from '@testing-library/react';

jest.mock('@/lib/apiFetch', () => ({ apiFetch: jest.fn() }));
jest.mock('@/components/auth/ConfigProvider', () => ({
  useConfig: () => ({ config: { supportedTokens: [{ symbol: 'USDC', address: '0x1', decimals: 6 }] } }),
}));

import { apiFetch } from '@/lib/apiFetch';
import GroupLinkReport from '@/components/admin/GroupLinkReport';

const mockFetch = apiFetch as jest.MockedFunction<typeof apiFetch>;
const answer = (rows: unknown) => mockFetch.mockResolvedValue({ ok: true, json: async () => rows } as any);

beforeEach(() => jest.clearAllMocks());

const open = () => {
  render(<GroupLinkReport />);
  fireEvent.click(screen.getByRole('button', { name: /show group links/i }));
};

it('asks nothing until the admin asks for it', () => {
  render(<GroupLinkReport />);
  expect(mockFetch).not.toHaveBeenCalled();
});

it("asks communitiesservice's report and shows a row per group", async () => {
  answer([
    {
      slug: 'group-a', groupName: 'Group A', platform: 'telegram', groupLink: 'https://t.me/a',
      signedUpAt: 1796083200, payments: 3, volume: { USDC: 75500000 }, latestPaymentAt: 1796169600,
    },
    {
      slug: 'group-b', groupName: 'Group B', platform: 'discord', groupLink: 'https://discord.gg/b',
      signedUpAt: 1796083200, payments: 0, volume: {}, latestPaymentAt: null,
    },
  ]);

  open();

  expect(await screen.findByText('Group A')).toBeInTheDocument();
  expect(screen.getByText('group-a')).toBeInTheDocument();
  expect(screen.getByText('75.5 USDC')).toBeInTheDocument();
  expect(screen.getByText('2026-12-02')).toBeInTheDocument();
  expect(screen.getByText('Group B')).toBeInTheDocument();
  expect(mockFetch.mock.calls[0][0]).toBe('/api/communities/report');
});

it('says so when no group has signed up', async () => {
  answer([]);
  open();
  expect(await screen.findByText(/no groups have signed up/i)).toBeInTheDocument();
});

it('says so when the report cannot be read', async () => {
  mockFetch.mockResolvedValue({ ok: false, status: 403, json: async () => ({}) } as any);
  open();
  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/could not load/i));
});
