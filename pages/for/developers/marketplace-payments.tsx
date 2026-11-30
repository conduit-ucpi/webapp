import LandingPageView from '@/components/landing-pages/LandingPageView';
import { marketplacePayments } from '@/config/landingPages';

/** A search landing page: the words are in config/landingPages, the template in components/landing-pages. */
export default function MarketplacePayments() {
  return <LandingPageView page={marketplacePayments} />;
}
