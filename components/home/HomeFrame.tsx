import { ComponentType, useEffect, useState } from 'react';
import Head from 'next/head';
import SEO from '@/components/SEO';
import { financialServiceSchema, articleSchema } from '@/utils/structuredData';
import { getSiteNameFromDomain } from '@/utils/siteName';
import SiteNav from '@/components/layout/SiteNav';
import LandingFooter from '@/components/landing-test/LandingFooter';
import { lt, themeCss } from '@/components/landing-test/theme';
import { LANDING_PAGE_LOOK } from '@/config/looks';
import { Announcement } from '@/components/landing-test/scrolly';
import { FAQ_SHORT, SEO_KEYWORDS } from '@/components/landing-test/content';

/*
 * Everything on the homepage that is not its body: the search-engine tags, the look, the
 * announcement, the site header and the footer. The body (components/home/HomeBody) is rendered
 * between the header and the footer and owns everything in between.
 */

/** The questions the homepage answers, as search engines read them: the same words as the page. */
const homeFaqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ_SHORT.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
};

const ID = 'home';

export interface HomeBodyProps {
  /** The site's name on this domain, as the footer shows it. */
  brand: string;
}

/** The page for one homepage variant: the frame around the given body. */
export function homePage(Body: ComponentType<HomeBodyProps>) {
  return function Home() {
    const [siteName, setSiteName] = useState('Stabledrop.me');
    useEffect(() => setSiteName(getSiteNameFromDomain()), []);

    return (
      <>
        <SEO
          title="Stabledrop: Stablecoin Payments With Buyer Protection, 1%"
          description="Pay or get paid in stablecoins, with the money held in a contract until the date you agree. The buyer can dispute before it; no chargebacks after. 1% fee."
          keywords={SEO_KEYWORDS}
          canonical="/"
          structuredData={[financialServiceSchema, articleSchema, homeFaqSchema]}
        />
        <Head>
          {LANDING_PAGE_LOOK.fontsHref && (
            // eslint-disable-next-line @next/next/no-page-custom-font -- this page's own face, not a site-wide font
            <link href={LANDING_PAGE_LOOK.fontsHref} rel="stylesheet" />
          )}
          <style>{themeCss(ID, LANDING_PAGE_LOOK.landingLight ?? LANDING_PAGE_LOOK.landing, LANDING_PAGE_LOOK.landing)}</style>
        </Head>

        <div id={ID} className={`${lt.bg} ${lt.fg} min-h-screen flex flex-col`} style={{ fontFamily: 'var(--lt-font)' }}>
          <Announcement />
          <SiteNav className="sticky top-0 z-40" />

          <Body brand={siteName} />

          <LandingFooter brand={siteName} />
        </div>
      </>
    );
  };
}
