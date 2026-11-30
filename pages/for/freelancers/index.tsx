import LandingPageView from '@/components/landing-pages/LandingPageView';
import { freelancersHub } from '@/config/landingPages';

/** A search landing page: the words are in config/landingPages, the template in components/landing-pages. */
export default function FreelancersHub() {
  return <LandingPageView page={freelancersHub} />;
}
