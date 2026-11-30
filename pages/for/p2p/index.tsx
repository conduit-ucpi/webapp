import LandingPageView from '@/components/landing-pages/LandingPageView';
import { p2pHub } from '@/config/landingPages';

/** A search landing page: the words are in config/landingPages, the template in components/landing-pages. */
export default function P2pHub() {
  return <LandingPageView page={p2pHub} />;
}
