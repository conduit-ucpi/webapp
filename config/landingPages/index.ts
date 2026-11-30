import { aiAgentPayments, mcpPayments, x402Refunds, x402VsAp2 } from './aiAgents';
import { pricing } from './pricing';
import { security } from './security';
import type { LandingPage } from './types';

/**
 * Every search landing page on the site. Adding one: write its entry, list it here, and give it a
 * route file under pages/ at the same path (see pages/pricing.tsx for the three lines).
 * __tests__/config/landingPages.test.ts fails if a listed page has no route file, or the reverse.
 */
export const LANDING_PAGES: LandingPage[] = [
  aiAgentPayments,
  mcpPayments,
  x402Refunds,
  x402VsAp2,
  pricing,
  security,
];

export { aiAgentPayments, mcpPayments, x402Refunds, x402VsAp2, pricing, security };
