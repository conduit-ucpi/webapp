import LandingPageView from '@/components/landing-pages/LandingPageView';
import { vape } from '@/config/landingPages';

/** A search landing page: the words are in config/landingPages, the template in components/landing-pages. */
export default function Vape() {
  return <LandingPageView page={vape} />;
}
