import LandingPageView from '@/components/landing-pages/LandingPageView';
import { ap2Protocol } from '@/config/landingPages';

/** A search landing page: the words are in config/landingPages, the template in components/landing-pages. */
export default function Ap2Protocol() {
  return <LandingPageView page={ap2Protocol} />;
}
