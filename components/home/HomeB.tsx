import HomeSections, { HomeHero } from '@/components/landing-test/HomeSections';
import type { HomeBodyProps } from './HomeFrame';

/*
 * Homepage body, variant B (served at /b): the homepage as it was until 24 Nov 2026, with its
 * hero and every section open on the page. The same body is kept at /landing_old.
 */
export default function HomeB({ brand }: HomeBodyProps) {
  return (
    <>
      <HomeHero brand={brand} />
      <HomeSections />
    </>
  );
}
