import LandingPageView from '@/components/landing-pages/LandingPageView';
import { x402Refunds } from '@/config/landingPages';

/** A search landing page: the words are in config/landingPages, the template in components/landing-pages. */
export default function X402Refunds() {
  return <LandingPageView page={x402Refunds} />;
}
