/*
 * The homepage's variants, for comparing two versions of it. Each is the same frame (site
 * header and footer) around its own body: components/home/HomeA.tsx at /a (the chooser),
 * HomeB.tsx at /b (the previous homepage).
 * The homepage itself (/) renders A.
 */
export const HOME_VARIANT_PATHS = ['/a', '/b'];

/**
 * The share of visitors given variant B: 0 sends everyone to A, 0.5 splits them evenly.
 * public/_worker.js applies the same figure on Cloudflare (SHARE_B) and must be changed with it.
 */
export const HOME_VARIANT_B_SHARE = 0;

/** The homepage or one of its variants: pages that carry their own header and footer. */
export function isHomePath(pathname: string): boolean {
  return pathname === '/' || HOME_VARIANT_PATHS.includes(pathname);
}

/**
 * Where to send a visitor who reached / by a link inside the site (the header's logo, say).
 * Such a move happens in the browser and never passes the split in public/_worker.js, so the
 * homepage does the sending itself. No cookie or storage is used: the answer comes from the
 * address this browser tab was loaded at.
 *
 * - Loaded at a variant: back to that variant, so the visitor keeps the version they were given.
 * - Loaded at any other page: a variant at random, in the split's own proportions.
 * - Loaded at / itself: null, stay. Only a build with no split in front of it serves / at all
 *   (local development, the box).
 */
export function variantForInAppArrival(): string | null {
  const entry = typeof performance !== 'undefined' ? performance.getEntriesByType?.('navigation')[0] : undefined;
  if (!entry) return null;
  const loadedAt = new URL(entry.name).pathname.replace(/\/$/, '') || '/';
  if (loadedAt === '/') return null;
  if (HOME_VARIANT_PATHS.includes(loadedAt)) return loadedAt;
  return Math.random() < HOME_VARIANT_B_SHARE ? '/b' : '/a';
}
