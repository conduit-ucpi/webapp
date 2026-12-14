import Head from 'next/head';
import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { withNodes } from '@conduit-ucpi/whitelabel-sdk';
import { useMiscT } from '@/config/locales/pages/misc';

/**
 * A page that has moved, for the static export. On the box, next.config.js redirects before the
 * page is ever reached; a static export cannot redirect, so the old address serves this instead:
 * a meta refresh that works without JavaScript, the router call that is faster when JS runs, and
 * `noindex` so the old address drops out of search results (and out of the sitemap, which skips
 * any page file that says noindex) in favour of the new one.
 *
 * `relative` is the new address as seen from the old one ('../for/merchants/'), so the refresh
 * keeps whatever basePath the export was built with. `label` is the new page's name, already in
 * the reader's language (the page that moved takes it from the same catalogue as the sentence).
 */
export default function MovedPage({ to, relative, label }: { to: string; relative: string; label: string }) {
  const t = useMiscT();
  const router = useRouter();
  useEffect(() => {
    router.replace(to);
  }, [router, to]);

  return (
    <>
      <Head>
        <title>{label}</title>
        <meta name="robots" content="noindex" />
        <meta httpEquiv="refresh" content={`0; url=${relative}`} />
        <link rel="canonical" href={`https://stabledrop.me${to}/`} />
      </Head>
      <p style={{ padding: '2rem' }}>
        {withNodes(t('moved.sentence'), { link: <Link href={to}>{label}</Link> })}
      </p>
    </>
  );
}
