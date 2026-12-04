/**
 * useDeliveryTerms asks for the payment contract's own limits on delivery mode and never states
 * one itself.
 */
import { renderHook, waitFor } from '@testing-library/react';
import { useDeliveryTerms } from '@/hooks/useDeliveryTerms';

const answer = (status: number, body: unknown) =>
  ({ ok: status < 400, status, json: async () => body }) as Response;

describe('useDeliveryTerms', () => {
  const fetchMock = jest.fn();
  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  it("gives the contract's figures as chainservice read them", async () => {
    fetchMock.mockResolvedValue(answer(200, { success: true, minDisputeWindowSeconds: 259_200, minBackstopSeconds: 8_640_000 }));
    const { result } = renderHook(() => useDeliveryTerms());

    await waitFor(() => expect(result.current.state).toBe('read'));
    expect(result.current).toEqual({ state: 'read', minDisputeWindowSeconds: 259_200, minBackstopSeconds: 8_640_000 });
    expect(fetchMock.mock.calls[0][0]).toBe('/api/chain/delivery-terms');
  });

  it('is unavailable, with no figure, when the chain cannot be read', async () => {
    fetchMock.mockResolvedValue(answer(503, { success: false, error: 'Could not read MIN_BACKSTOP_MATURITY' }));
    const { result } = renderHook(() => useDeliveryTerms());
    await waitFor(() => expect(result.current.state).toBe('unavailable'));
  });

  it('is unavailable when a figure is missing from the answer', async () => {
    fetchMock.mockResolvedValue(answer(200, { success: true, minDisputeWindowSeconds: 259_200 }));
    const { result } = renderHook(() => useDeliveryTerms());
    await waitFor(() => expect(result.current.state).toBe('unavailable'));
  });

  it('is unavailable when the request fails', async () => {
    fetchMock.mockRejectedValue(new Error('offline'));
    const { result } = renderHook(() => useDeliveryTerms());
    await waitFor(() => expect(result.current.state).toBe('unavailable'));
  });
});
