import Link from 'next/link';
import Button from '@/components/ui/Button';
import InteractiveDemo from '@/components/landing/InteractiveDemo';
import SEO from '@/components/SEO';
import { GetStaticProps } from 'next';
import { isr } from '@/utils/isr';
import { useHowItWorksT } from '@/config/locales/pages/howItWorks';

export default function HowItWorks() {
  const t = useHowItWorksT();
  return (
    <>
      <SEO
        title={t('seo.title')}
        description={t('seo.description')}
        keywords={t('seo.keywords')}
        canonical="/how-it-works"
      />
      <div className="bg-white dark:bg-secondary-900 min-h-screen transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <InteractiveDemo />

          <div className="mt-12 text-center">
            <p className="text-lg text-secondary-600 dark:text-secondary-400 mb-6">
              {t('cta.prompt')}
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/#get-started">
                <Button size="lg" className="px-8">
                  {t('cta.getStarted')}
                </Button>
              </Link>
              <Link href="/faq">
                <Button variant="outline" size="lg" className="px-8">
                  {t('cta.faq')}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export const getStaticProps: GetStaticProps = async () => {
  return {
    props: {},
    ...isr(3600),
  };
};
