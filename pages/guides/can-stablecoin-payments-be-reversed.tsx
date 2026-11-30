import LandingPageView from '@/components/landing-pages/LandingPageView';
import { reversible } from '@/config/landingPages';

/** A search landing page: the words are in config/landingPages, the template in components/landing-pages. */
export default function Reversible() {
  return <LandingPageView page={reversible} />;
}
