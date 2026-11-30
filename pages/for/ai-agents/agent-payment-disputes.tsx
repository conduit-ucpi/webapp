import LandingPageView from '@/components/landing-pages/LandingPageView';
import { agentPaymentDisputes } from '@/config/landingPages';

/** A search landing page: the words are in config/landingPages, the template in components/landing-pages. */
export default function AgentPaymentDisputes() {
  return <LandingPageView page={agentPaymentDisputes} />;
}
