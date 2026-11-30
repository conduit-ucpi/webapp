import LandingPageView from '@/components/landing-pages/LandingPageView';
import { disputeResolution } from '@/config/landingPages';

/** A search landing page: the words are in config/landingPages, the template in components/landing-pages. */
export default function DisputeResolution() {
  return <LandingPageView page={disputeResolution} />;
}
