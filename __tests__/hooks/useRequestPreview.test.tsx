/**
 * useRequestPreview: a preview, or 'none' for every kind of failure, so the page falls back to the
 * intro → sign-in flow it always had.
 */
import { renderHook, waitFor } from '@testing-library/react';
import { useRequestPreview } from '@/hooks/useRequestPreview';

const preview = {
  id: 'req-1',
  amount: 12_500_000,
  currencySymbol: 'USDC',
  description: 'Logo design',
  expiryTimestamp: 1900000000,
  deliveryDisputeWindow: 0,
  sellerAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0',
  sellerEmail: 'se***@example.com',
};

const realFetch = global.fetch;
afterEach(() => {
  global.fetch = realFetch;
});

it('reads the preview for a signed-out visitor, without cookies', async () => {
  const fetchMock = jest.fn().mockResolvedValue({ ok: true, json: async () => preview });
  global.fetch = fetchMock as any;
  const { result } = renderHook(() => useRequestPreview('req-1', true));
  expect(result.current).toBe('loading');
  await waitFor(() => expect(result.current).toEqual(preview));
  expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/contracts\/req-1\/preview$/);
  expect(fetchMock.mock.calls[0][1]).toMatchObject({ credentials: 'omit' });
});

it.each<[string, () => Promise<unknown>]>([
  ['a 404', () => Promise.resolve({ ok: false, status: 404, json: async () => ({}) })],
  ['a network failure', () => Promise.reject(new Error('offline'))],
  ['another request', () => Promise.resolve({ ok: true, json: async () => ({ ...preview, id: 'req-2' }) })],
])('is none after %s', async (_name, answer) => {
  global.fetch = jest.fn(answer) as any;
  const { result } = renderHook(() => useRequestPreview('req-1', true));
  await waitFor(() => expect(result.current).toBe('none'));
});

it('does not ask for a visitor already signed in', () => {
  const fetchMock = jest.fn();
  global.fetch = fetchMock as any;
  const { result } = renderHook(() => useRequestPreview('req-1', false));
  expect(result.current).toBe('none');
  expect(fetchMock).not.toHaveBeenCalled();
});

it('keeps the preview after sign-in, and does not ask again', async () => {
  const fetchMock = jest.fn().mockResolvedValue({ ok: true, json: async () => preview });
  global.fetch = fetchMock as any;
  const { result, rerender } = renderHook(({ out }) => useRequestPreview('req-1', out), { initialProps: { out: true } });
  await waitFor(() => expect(result.current).toEqual(preview));
  rerender({ out: false });
  expect(result.current).toEqual(preview);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
