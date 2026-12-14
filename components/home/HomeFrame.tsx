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
import { usePageLocale } from '@/config/locales';
import { homeWords } from '@/components/landing-test/content';

/*
 * Everything on the homepage that is not its body: the search-engine tags, the look, the
 * announcement, the site header and the footer. The body (components/home/HomeBody) is rendered
 * between the header and the footer and owns everything in between.
 *
 * The title and description a search result shows are site/home.json in conduit-ucpi/site-content.
 */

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
    // English in the HTML the server writes; the visitor's language once the browser has it.
    const { seo } = homeWords(usePageLocale());

    return (
      <>
        <SEO
          title={seo.title}
          description={seo.description}
          keywords={seo.keywords}
          canonical="/"
          structuredData={[financialServiceSchema, articleSchema]}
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
