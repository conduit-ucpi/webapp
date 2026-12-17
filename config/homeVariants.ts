/*
 * The homepage's address. It used to have two variants, /a and /b, split by a Cloudflare worker
 * (public/_worker.js) so they could be compared; there is one homepage now, served at / itself,
 * and both variants redirect to it. What remains is the one question other code asks.
 */

import { spanishAddressOf } from '@/lib/content/addresses';

/**
 * The homepage, at / or at its Spanish address /es (pages/es/index.tsx is the same page): the page
 * that carries its own header and footer.
 */
export function isHomePath(pathname: string): boolean {
  return pathname === '/' || pathname === spanishAddressOf('/');
}
