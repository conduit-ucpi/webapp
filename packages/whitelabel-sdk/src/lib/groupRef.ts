/**
 * The group link a /create visit came through (`/create/?ref=<slug>`, Stabledrop for Communities).
 *
 * Kept in sessionStorage as well as read from the address, because signing in can take the
 * member away and back without it. Attribution only: anything that is not a slug is ignored, and
 * ap2service and contractservice drop a bad one again rather than refuse the request.
 */
import { useMemo } from 'react';
import { useRouter } from 'next/router';

export const GROUP_REF_STORAGE_KEY = 'sd.groupRef';
const GROUP_REF = /^[a-z0-9-]{2,64}$/;

type RefStorage = Pick<Storage, 'getItem' | 'setItem'>;

const isRef = (value: unknown): value is string => typeof value === 'string' && GROUP_REF.test(value);

/** The ref from the link (kept for later), else the one kept earlier this visit, else null. */
export function groupRefFrom(queryRef: unknown, storage: RefStorage | null): string | null {
  if (isRef(queryRef)) {
    try {
      storage?.setItem(GROUP_REF_STORAGE_KEY, queryRef);
    } catch {
      // Storage blocked: the ref still goes with a request made on this page.
    }
    return queryRef;
  }
  try {
    const kept = storage?.getItem(GROUP_REF_STORAGE_KEY);
    return isRef(kept) ? kept : null;
  } catch {
    return null;
  }
}

function sessionStorageOrNull(): RefStorage | null {
  try {
    return typeof window === 'undefined' ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

export function useGroupRef(): string | null {
  const queryRef = useRouter()?.query?.ref;
  return useMemo(() => groupRefFrom(queryRef, sessionStorageOrNull()), [queryRef]);
}
