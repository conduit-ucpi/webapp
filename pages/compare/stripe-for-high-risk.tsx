import LandingPageView from '@/components/landing-pages/LandingPageView';
import { stripeForHighRisk } from '@/config/landingPages';

/** A search landing page: the words are in config/landingPages, the template in components/landing-pages. */
export default function StripeForHighRisk() {
  return <LandingPageView page={stripeForHighRisk} />;
}
