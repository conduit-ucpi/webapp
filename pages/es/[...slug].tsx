import type { GetStaticPaths, GetStaticProps } from 'next';
import LandingPageView, { LandingPageProps } from '@/components/landing-pages/LandingPageView';
import { buildsContentPages, loadLandingPages, loadSpanishLandingPages } from '@/lib/content/landingPages';
import { spanishAddress, spanishAddresses } from '@/lib/content/spanishAddresses';
import type { PageAddress } from '@/lib/content/addresses';
import type { RelatedPage } from '@/lib/content/types';

/**
 * Every landing page in Spanish, at /es/<its English address> (15 Dec 2026): the same template
 * as pages/[...slug].tsx, handed the words of name.es.json. The HTML as served is Spanish, which
 * is the point: a search engine reads what is served, and until this existed Spanish was only
 * ever swapped in by the browser.
 *
 * ⚠️ ONLY SPANISH THAT IS FIT TO SHOW HAS A PAGE (reviewSpanishLandingPages): a page whose
 *    Spanish is missing, behind its English or not the same page has no /es address at all,
 *    and the build warns. scripts/generate-sitemap.js lists the same pages by the same rule
 *    (__tests__/config/sitemap-spanish.test.ts holds the two together).
 *
 * As with the English route, a server build with CONTENT_PAGES=off makes none of these.
 */
type Props = LandingPageProps & { address: PageAddress };

export default function SpanishContentPage(props: Props) {
  return <LandingPageView {...props} />;
}

export const getStaticPaths: GetStaticPaths = async () => {
  if (!buildsContentPages()) return { paths: [], fallback: false };
  return {
    paths: loadSpanishLandingPages().map((page) => ({ params: { slug: page.path.slice(1).split('/') } })),
    fallback: false,
  };
};

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const english = loadLandingPages();
  const spanish = loadSpanishLandingPages(undefined, english);
  const address = `/${(params?.slug as string[]).join('/')}`;
  const page = spanish.find((p) => p.path === address);
  if (!page) return { notFound: true };
  // A page it points to is named in Spanish if that one has Spanish, and in English until then.
  const related: RelatedPage[] = page.related
    .map((other) => spanish.find((p) => p.path === other) ?? english.find((p) => p.path === other))
    .filter((other): other is NonNullable<typeof other> => Boolean(other))
    .map((other) => ({ path: other.path, heading: other.heading }));
  return { props: { page, related, address: spanishAddress(address, spanishAddresses(spanish)) } };
};
