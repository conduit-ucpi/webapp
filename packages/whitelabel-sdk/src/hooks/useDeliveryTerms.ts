import { useEffect, useState } from 'react';
import { apiFetch } from '../lib/apiFetch';

/**
 * The payment contract's own limits on delivery mode, in seconds.
 *
 * ⚠️ NEVER STATED HERE. /api/chain/delivery-terms asks chainservice, which reads them from the
 *    escrow implementation. When they cannot be read the answer is `unavailable`, with no
 *    figure: a screen then says so rather than showing a number nobody confirmed.
 */
export type DeliveryTerms =
  | { state: 'loading' }
  | { state: 'read'; minDisputeWindowSeconds: number; minBackstopSeconds: number }
  | { state: 'unavailable' };

const isSeconds = (value: unknown): value is number => Number.isInteger(value) && (value as number) > 0;

export function useDeliveryTerms(): DeliveryTerms {
  const [terms, setTerms] = useState<DeliveryTerms>({ state: 'loading' });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await apiFetch('/api/chain/delivery-terms');
        const body = await response.json().catch(() => ({}));
        if (cancelled) return;
        if (!response.ok || !body.success || !isSeconds(body.minDisputeWindowSeconds) || !isSeconds(body.minBackstopSeconds)) {
          return setTerms({ state: 'unavailable' });
        }
        setTerms({
          state: 'read',
          minDisputeWindowSeconds: body.minDisputeWindowSeconds,
          minBackstopSeconds: body.minBackstopSeconds,
        });
      } catch {
        if (!cancelled) setTerms({ state: 'unavailable' });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return terms;
}
