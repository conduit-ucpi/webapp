import LandingPageView from '@/components/landing-pages/LandingPageView';
import { glossThirdVoter } from '@/config/landingPages';

/** A search landing page: the words are in config/landingPages, the template in components/landing-pages. */
export default function GlossThirdVoter() {
  return <LandingPageView page={glossThirdVoter} />;
}
