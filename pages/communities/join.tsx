import SEO from '@/components/SEO';
import CommunityRequestForm from '@/components/communities/CommunityRequestForm';
import { useCommunitiesJoinT } from '@/config/locales/pages/communitiesJoin';

/**
 * /communities/join: where the /communities landing page's main button leads. A group admin signs
 * their group up and is emailed its link and a message to pin (only there: the inbox is the proof
 * of the address).
 *
 * Not for search (noindex): /communities is the page that answers the search, and this one is
 * only its form.
 */
export default function CommunitiesJoin() {
  const t = useCommunitiesJoinT();
  return (
    <>
      <SEO title={t('seo.title')} description={t('seo.description')} canonical="/communities/join" noindex />
      <div className="bg-white dark:bg-secondary-900 transition-colors">
        <div className="max-w-3xl mx-auto px-6 sm:px-8 py-16 lg:py-20">
          <header className="mb-8">
            <p className="text-xs tracking-[0.2em] uppercase text-secondary-400 dark:text-secondary-500 mb-4">{t('eyebrow')}</p>
            <h1 className="text-4xl sm:text-5xl font-semibold text-secondary-900 dark:text-white leading-[1.1] tracking-tight">{t('heading')}</h1>
            <p className="mt-5 text-lg text-secondary-500 dark:text-secondary-400 max-w-2xl leading-relaxed">{t('intro')}</p>
          </header>
          <CommunityRequestForm />
        </div>
      </div>
    </>
  );
}
