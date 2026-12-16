import { useEffect, useRef, useState } from 'react';
import { apiFetch } from '@/lib/apiFetch';
import { previewFromBody, type RequestPreview } from '@/lib/requestPreview';

/**
 * The public preview of a payment request, for /contract-pay before its buyer signs in
 * (lib/requestPreview, docs/handoffs/contractservice-request-preview.md).
 *
 * 'loading' until it is known, then the preview or 'none'. ⚠️ EVERY FAILURE IS 'none': claimed,
 * paid, expired, unknown, rate-limited, offline, or contractservice not having the endpoint yet.
 * The page then shows exactly what it showed before previews existed.
 *
 * Asked once, while signed out. Kept after sign-in, so the page can go on showing the same card
 * while the signed-in read catches up.
 */
export type RequestPreviewState = 'loading' | 'none' | RequestPreview;

export function useRequestPreview(contractId: unknown, signedOut: boolean): RequestPreviewState {
  const [state, setState] = useState<RequestPreviewState>('loading');
  // Which id has been asked about. A ref, not state, and no cancelling on cleanup: an effect run
  // twice (React's development check) must not leave the one request it made unanswered.
  const asked = useRef<string | null>(null);

  useEffect(() => {
    if (typeof contractId !== 'string' || !contractId || asked.current === contractId) return;
    if (!signedOut) {
      setState((current) => (current === 'loading' ? 'none' : current));
      return;
    }
    asked.current = contractId;
    void (async () => {
      try {
        const response = await apiFetch(`/api/contracts/${encodeURIComponent(contractId)}/preview`, { credentials: 'omit' });
        const preview = response.ok ? previewFromBody(await response.json()) : null;
        if (asked.current === contractId) setState(preview && preview.id === contractId ? preview : 'none');
      } catch {
        if (asked.current === contractId) setState('none');
      }
    })();
  }, [contractId, signedOut]);

  return state;
}
