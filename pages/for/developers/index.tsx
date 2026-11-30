import LandingPageView from '@/components/landing-pages/LandingPageView';
import { developersHub } from '@/config/landingPages';

/** A search landing page: the words are in config/landingPages, the template in components/landing-pages. */
export default function DevelopersHub() {
  return <LandingPageView page={developersHub} />;
}
