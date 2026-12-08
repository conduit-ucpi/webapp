/**
 * The "Try Stabledrop" dropdown's choices, and the places it sits. Each choice is
 * logged (pages/api/telemetry/try-choice.ts), so we learn what visitors came for, and leads to its
 * destination below. The page and the server read this one list, so they cannot disagree.
 */
export const TRY_CHOICES = ['send', 'receive', 'checkout', 'dashboard', 'liquidity', 'b2b'] as const;
export type TryChoice = (typeof TRY_CHOICES)[number];

/** Where the dropdown was: the site header, or the homepage's hero or pricing box. */
export const TRY_PLACES = ['header', 'hero', 'pricing'] as const;
export type TryPlace = (typeof TRY_PLACES)[number];

/** Where each choice leads: Checkout to the plugins page, Liquidity to the liquidity marketplace, everything else to the dashboard, which signs them in. */
export const TRY_DESTINATIONS: Record<TryChoice, string> = {
  send: '/dashboard',
  receive: '/dashboard',
  checkout: '/plugins',
  dashboard: '/dashboard',
  liquidity: '/liquidity',
  b2b: '/dashboard',
};
