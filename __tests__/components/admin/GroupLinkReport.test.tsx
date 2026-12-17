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

it('asks for the last twelve months and shows a row per group per month', async () => {
  answer([
    { ref: 'group-a', month: '2026-12', payments: 3, funded: 2, fundedVolume: { USDC: 75500000 } },
    { ref: 'group-b', month: '2026-11', payments: 1, funded: 1, fundedVolume: { WEIRD: 42 } },
  ]);

  open();

  expect(await screen.findByText('group-a')).toBeInTheDocument();
  expect(screen.getByText('2026-12')).toBeInTheDocument();
  expect(screen.getByText('75.5 USDC')).toBeInTheDocument();
  expect(screen.getByText('42 WEIRD (base units)')).toBeInTheDocument();

  const [url, init] = mockFetch.mock.calls[0];
  expect(url).toBe('/api/contracts/reporting/refs');
  const body = JSON.parse(String(init?.body));
  const year = 366 * 24 * 60 * 60;
  expect(body.createdTimestampTo - body.createdTimestampFrom).toBeGreaterThanOrEqual(year - 2 * 24 * 60 * 60);
  expect(body.createdTimestampTo - body.createdTimestampFrom).toBeLessThanOrEqual(year);
});

it('says so when no payment came through a group link', async () => {
  answer([]);
  open();
  expect(await screen.findByText(/no payments through group links/i)).toBeInTheDocument();
});

it('says so when the report cannot be read', async () => {
  mockFetch.mockResolvedValue({ ok: false, status: 403, json: async () => ({}) } as any);
  open();
  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/could not load/i));
});
