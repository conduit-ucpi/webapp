import { useEffect, useState } from 'react';
import { GetStaticProps } from 'next';
import { useRouter } from 'next/router';
import { homePage } from '@/components/home/HomeFrame';
import HomeA from '@/components/home/HomeA';
import { variantForInAppArrival } from '@/config/homeVariants';
import { isr } from '@/utils/isr';

/*
 * The homepage: the shared frame (components/home/HomeFrame) around variant A's body. The
 * variants are also served under their own addresses, /a and /b, so the two can be compared.
 * /landing_simple renders this page.
 *
 * On the live site a visit to / is split between /a and /b before this page loads
 * (public/_worker.js), so it is only seen by someone following a link to / from inside the
 * site. They are sent on to a variant here; see variantForInAppArrival.
 */
const HomeAPage = homePage(HomeA);
// What is shown for the moment before a visitor is sent on: the header and footer around an
// empty body, so no variant's content appears and then changes.
const HomeOnTheWay = homePage(() => <main className="flex-1" />);

export default function Home() {
  const router = useRouter();
  // Decided before the first paint, not after it. A page loaded at / decides "stay" (null), which
  // is also what the server rendered. /landing_simple renders this page and stays put.
  const [variant] = useState(() =>
    typeof window === 'undefined' || router.pathname !== '/' ? null : variantForInAppArrival()
  );
  useEffect(() => {
    // The anchor is kept: the nav's Pricing link from other pages is /#pricing.
    if (variant) router.replace(`${variant}/${window.location.search}${window.location.hash}`);
    // Once, on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return variant ? <HomeOnTheWay /> : <HomeAPage />;
}

export const getStaticProps: GetStaticProps = async () => ({ props: {}, ...isr(3600) });
