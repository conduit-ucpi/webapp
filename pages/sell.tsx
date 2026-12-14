import Link from 'next/link';
import Head from 'next/head';
import { useRouter } from 'next/router';
import SEO from '@/components/SEO';
import Fade from '@/components/ui/Fade';
import { btnPrimary, btnOutline } from '@/utils/landingStyles';
import { financialServiceSchema, articleSchema } from '@/utils/structuredData';
import { GetStaticProps } from 'next';
import { getSiteNameFromDomain } from '@/utils/siteName';
import { useAuth } from '@/components/auth';
import { motion } from 'framer-motion';
import { isr } from '@/utils/isr';
import { useSellT, sellEn } from '@/config/locales/pages/sell';

type SellKey = keyof typeof sellEn;

const STEPS: { num: string; title: SellKey; desc: SellKey }[] = [
  { num: '01', title: 'how.1.title', desc: 'how.1.desc' },
  { num: '02', title: 'how.2.title', desc: 'how.2.desc' },
  { num: '03', title: 'how.3.title', desc: 'how.3.desc' },
];

const pairs = (section: string, names: string[]) =>
  names.map((name) => ({ label: `${section}.${name}.label` as SellKey, text: `${section}.${name}.text` as SellKey }));

const REASONS = pairs('why', ['chargebacks', 'processor', 'settlement', 'anySale', 'buyer', 'signup']);
const USE_CASES = pairs('who', ['freelancers', 'online', 'services', 'crossBorder']);

const PRICING_ROWS: { label: SellKey; value: SellKey }[] = [
  { label: 'pricing.setup', value: 'pricing.none' },
  { label: 'pricing.monthly', value: 'pricing.none' },
  { label: 'pricing.chargeback', value: 'pricing.none' },
  { label: 'pricing.hold', value: 'pricing.none' },
  { label: 'pricing.vetting', value: 'pricing.none' },
  { label: 'pricing.testing', value: 'pricing.free' },
];

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function Sell() {
  const router = useRouter();
  const t = useSellT();
  const { user, connect } = useAuth();

  const handleConnectAndNavigate = async (destination: string) => {
    if (user) {
      router.push(destination);
      return;
    }
    if (connect) {
      const result = await connect();
      if (result?.success) {
        router.push(destination);
      }
    }
  };

  const siteName = getSiteNameFromDomain();

  const heroStagger = {
    hidden: {},
    show: { transition: { staggerChildren: 0.12 } },
  };
  const heroChild = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.4, 0.25, 1] as const } },
  };

  return (
    <>
      <SEO
        title={t('seo.title', { siteName })}
        description={t('seo.description')}
        keywords={t('seo.keywords')}
        canonical="/sell"
        structuredData={[financialServiceSchema, articleSchema]}
      />
      <Head>
        <link
          href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,300;6..72,400&display=swap"
          rel="stylesheet"
        />
      </Head>

      <div className="bg-white dark:bg-secondary-900 transition-colors">

        {/* ================================================================ */}
        {/* HERO                                                             */}
        {/* ================================================================ */}
        <section className="min-h-[90vh] flex items-center" aria-label={t('hero.aria')}>
          <div className="max-w-5xl mx-auto px-6 sm:px-8 py-24 lg:py-32 w-full">
            <motion.div variants={heroStagger} initial="hidden" animate="show">
              <motion.h1
                variants={heroChild}
                className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-secondary-900 dark:text-white leading-[1.1] tracking-tight max-w-3xl"
              >
                {t('hero.title')}{' '}
                <span className="text-primary-500">{t('hero.titleAccent')}</span>
              </motion.h1>

              <motion.p
                variants={heroChild}
                className="mt-6 text-base text-secondary-500 dark:text-secondary-400 max-w-xl leading-relaxed"
                style={{ fontFamily: 'var(--wl-font-accent)' }}
              >
                {t('hero.lead')}
              </motion.p>

              <motion.div variants={heroChild} className="mt-12 flex flex-wrap gap-3">
                <button className={btnPrimary} onClick={() => handleConnectAndNavigate('/create')}>{t('cta.create')}</button>
                <button className={btnOutline} onClick={() => handleConnectAndNavigate('/dashboard')}>{t('cta.dashboard')}</button>
              </motion.div>

              <motion.div variants={heroChild} className="mt-8 pt-8 border-t border-secondary-200 dark:border-secondary-700 max-w-md">
                <Link
                  href="/for/merchants"
                  className="text-sm text-secondary-500 dark:text-secondary-400 hover:text-primary-500 dark:hover:text-primary-400 transition-colors"
                >
                  {t('hero.merchants')}
                </Link>
              </motion.div>

              <motion.div
                variants={heroChild}
                className="mt-14 flex flex-wrap gap-x-8 gap-y-2 text-xs text-secondary-400 dark:text-secondary-500"
              >
                <span>{t('facts.fee')}</span>
                <span>{t('facts.settlement')}</span>
                <span>{t('facts.chargebacks')}</span>
                <span>{t('facts.vetting')}</span>
                <a href="https://github.com/conduit-ucpi/contracts" target="_blank" rel="noopener noreferrer" className="hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors underline">{t('facts.openSource')}</a>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* HOW SELLING WORKS                                                */}
        {/* ================================================================ */}
        <section
          className="border-t border-secondary-100 dark:border-secondary-800"
          aria-label={t('how.aria')}
        >
          <div className="max-w-5xl mx-auto px-6 sm:px-8 py-24 lg:py-32">
            <Fade>
              <p className="text-xs tracking-[0.2em] uppercase text-secondary-400 dark:text-secondary-500 mb-16">
                {t('how.eyebrow')}
              </p>
            </Fade>

            <div className="grid md:grid-cols-3 gap-x-12 gap-y-16">
              {STEPS.map((step, i) => (
                <Fade key={step.num} delay={i * 0.1}>
                  <div>
                    <span className="text-[3.5rem] sm:text-[5rem] leading-none font-extralight text-secondary-100 dark:text-secondary-800 select-none block mb-4">
                      {step.num}
                    </span>
                    <h3 className="text-lg font-medium text-secondary-900 dark:text-white mb-2">
                      {t(step.title)}
                    </h3>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400 leading-relaxed">
                      {t(step.desc)}
                    </p>
                  </div>
                </Fade>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* WHY SELLERS CHOOSE THIS                                          */}
        {/* ================================================================ */}
        <section
          className="border-t border-secondary-100 dark:border-secondary-800 bg-secondary-50 dark:bg-secondary-900"
          aria-label={t('why.aria')}
        >
          <div className="max-w-5xl mx-auto px-6 sm:px-8 py-24 lg:py-32">
            <Fade>
              <p className="text-xs tracking-[0.2em] uppercase text-secondary-400 dark:text-secondary-500 mb-6">
                {t('why.eyebrow', { siteName })}
              </p>
              <h2
                className="text-3xl sm:text-4xl font-light text-secondary-900 dark:text-white leading-snug max-w-2xl mb-16"
                style={{ fontFamily: 'var(--wl-font-accent)' }}
              >
                {t('why.title')}
              </h2>
            </Fade>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-10">
              {REASONS.map((item, i) => (
                <Fade key={i} delay={i * 0.06}>
                  <div>
                    <h3 className="text-sm font-medium text-secondary-900 dark:text-white mb-1">
                      {t(item.label)}
                    </h3>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400 leading-relaxed">
                      {t(item.text)}
                    </p>
                  </div>
                </Fade>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* USE CASES                                                        */}
        {/* ================================================================ */}
        <section
          className="border-t border-secondary-100 dark:border-secondary-800"
          aria-label={t('who.aria')}
        >
          <div className="max-w-5xl mx-auto px-6 sm:px-8 py-24 lg:py-32">
            <Fade>
              <p className="text-xs tracking-[0.2em] uppercase text-secondary-400 dark:text-secondary-500 mb-6">
                {t('who.eyebrow')}
              </p>
              <h2
                className="text-3xl sm:text-4xl font-light text-secondary-900 dark:text-white leading-snug max-w-2xl mb-16"
                style={{ fontFamily: 'var(--wl-font-accent)' }}
              >
                {t('who.title')}
              </h2>
            </Fade>

            <div className="grid sm:grid-cols-2 gap-x-12 gap-y-10">
              {USE_CASES.map((item, i) => (
                <Fade key={i} delay={i * 0.06}>
                  <div>
                    <h3 className="text-sm font-medium text-secondary-900 dark:text-white mb-1">
                      {t(item.label)}
                    </h3>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400 leading-relaxed">
                      {t(item.text)}
                    </p>
                  </div>
                </Fade>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* PRICING                                                          */}
        {/* ================================================================ */}
        <section
          className="border-t border-secondary-100 dark:border-secondary-800"
          aria-label={t('pricing.aria')}
        >
          <div className="max-w-5xl mx-auto px-6 sm:px-8 py-24 lg:py-32">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-24 items-center">
              <Fade>
                <div>
                  <span className="text-[8rem] sm:text-[10rem] lg:text-[12rem] leading-none font-extralight text-secondary-900 dark:text-white tracking-tighter select-none block">
                    1<span className="text-primary-500">%</span>
                  </span>
                  <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-2">
                    {t('pricing.per')}
                  </p>
                </div>
              </Fade>

              <Fade delay={0.1}>
                <div className="space-y-4 text-sm text-secondary-500 dark:text-secondary-400 pb-4">
                  {PRICING_ROWS.map((row, i) => (
                    <div
                      key={row.label}
                      className={i < PRICING_ROWS.length - 1 ? 'flex justify-between border-b border-secondary-100 dark:border-secondary-800 pb-3' : 'flex justify-between pb-3'}
                    >
                      <span>{t(row.label)}</span>
                      <span className="text-secondary-900 dark:text-white font-medium">{t(row.value)}</span>
                    </div>
                  ))}
                </div>
              </Fade>
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* FINAL CTA                                                        */}
        {/* ================================================================ */}
        <section
          className="border-t border-secondary-100 dark:border-secondary-800"
          aria-label={t('final.aria')}
        >
          <div className="max-w-5xl mx-auto px-6 sm:px-8 pt-24 lg:pt-28 pb-16 lg:pb-20">
            <Fade>
              <h2
                className="text-3xl sm:text-4xl font-light text-secondary-900 dark:text-white leading-snug mb-3"
                style={{ fontFamily: 'var(--wl-font-accent)' }}
              >
                {t('final.title')}
              </h2>
              <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-8 max-w-md">
                {t('final.lead')}
              </p>
              <div className="flex flex-wrap gap-3">
                <button className={btnPrimary} onClick={() => handleConnectAndNavigate('/create')}>{t('cta.create')}</button>
                <button className={btnOutline} onClick={() => handleConnectAndNavigate('/dashboard')}>{t('cta.dashboard')}</button>
              </div>
            </Fade>

            {/* Footer links */}
            <Fade delay={0.2}>
              <div className="mt-14 pt-8 border-t border-secondary-100 dark:border-secondary-800 flex flex-wrap gap-x-8 gap-y-3 text-xs text-secondary-400 dark:text-secondary-500">
                <Link href="/how-it-works" className="hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors">
                  {t('links.how')}
                </Link>
                <Link href="/faq" className="hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors">
                  {t('links.faq')}
                </Link>
                <a
                  href="https://github.com/conduit-ucpi/contracts"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors"
                >
                  {t('links.source')}
                </a>
                <a
                  href="mailto:info@stabledrop.me"
                  className="hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors"
                >
                  info@stabledrop.me
                </a>
              </div>
            </Fade>
          </div>
        </section>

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
