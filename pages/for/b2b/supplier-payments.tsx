import LandingPageView from '@/components/landing-pages/LandingPageView';
import { supplierPayments } from '@/config/landingPages';

/** A search landing page: the words are in config/landingPages, the template in components/landing-pages. */
export default function SupplierPayments() {
  return <LandingPageView page={supplierPayments} />;
}
