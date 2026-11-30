import LandingPageView from '@/components/landing-pages/LandingPageView';
import { b2bHub } from '@/config/landingPages';

/** A search landing page: the words are in config/landingPages, the template in components/landing-pages. */
export default function B2bHub() {
  return <LandingPageView page={b2bHub} />;
}
