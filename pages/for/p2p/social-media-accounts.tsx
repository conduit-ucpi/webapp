import LandingPageView from '@/components/landing-pages/LandingPageView';
import { socialAccounts } from '@/config/landingPages';

/** A search landing page: the words are in config/landingPages, the template in components/landing-pages. */
export default function SocialAccounts() {
  return <LandingPageView page={socialAccounts} />;
}
