import path from 'path';
import type { GetStaticPaths, GetStaticProps } from 'next';
import LandingPageView from '@/components/landing-pages/LandingPageView';
import { assertNoRouteCollisions, buildsContentPages, loadLandingPages } from '@/lib/content/landingPages';
import type { LandingPage, RelatedPage } from '@/lib/content/types';

/**
 * Every search landing page: one route for all of them. The words are the files under
 * content/pages (one file, one page, at the address the file sits at), the template is
 * components/landing-pages/LandingPageView.
 *
 * A page file elsewhere under pages/ always wins over this one, so this only ever answers for
 * addresses the app has no page of its own at; anything that is not a content file is a 404, as
 * it was before. Both builds bake every page at build time: nothing is read at request time.
 *
 * ⚠️ THE CONTENT BELONGS TO THE STATIC SITE, NOT THE SERVER. A build with CONTENT_PAGES=off makes
 *    none of these pages and never opens content/: that is how every server image is built,
 *    test and production (.github/workflows/build.yml), so that a change to the content only
 *    ever needs the static site rebuilt, and the server build does not depend on a folder that
 *    is on its way to a repository other people edit (CONTENT_REPO_PLAN.md). The static export
 *    ignores the setting: the site without its content is not a site.
 */
interface Props {
  page: LandingPage;
  related: RelatedPage[];
}

export default function ContentPage({ page, related }: Props) {
  return <LandingPageView page={page} related={related} />;
}

export const getStaticPaths: GetStaticPaths = async () => {
  if (!buildsContentPages()) return { paths: [], fallback: false };
  const pages = loadLandingPages();
  assertNoRouteCollisions(pages, path.join(process.cwd(), 'pages'));
  return {
    paths: pages.map((page) => ({ params: { slug: page.path.slice(1).split('/') } })),
    fallback: false,
  };
};

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const pages = loadLandingPages();
  const address = `/${(params?.slug as string[]).join('/')}`;
  const page = pages.find((p) => p.path === address);
  if (!page) return { notFound: true };
  const related = page.related
    .map((other) => pages.find((p) => p.path === other))
    .filter((other): other is LandingPage => Boolean(other))
    .map((other) => ({ path: other.path, heading: other.heading }));
  return { props: { page, related } };
};
