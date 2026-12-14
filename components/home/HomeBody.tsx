// A link that stays in Spanish on a Spanish page (/es/...).
import { SiteLink as Link } from '@/components/i18n/PageAddress';
import Fade from '@/components/ui/Fade';
import EscrowTimeline from '@/components/landing-test/EscrowTimeline';
import { lt } from '@/components/landing-test/theme';
import { ScrollyHero, card, eyebrow, h2, section } from '@/components/landing-test/scrolly';
import VideoEmbed from '@/components/landing-test/VideoEmbed';
import TryMenu from '@/components/layout/TryMenu';
import { homeWords } from '@/components/landing-test/content';
import { usePageLocale, usePageT } from '@/config/locales';
import type { HomeBodyProps } from './HomeFrame';

/*
 * The homepage's body, in four parts: what Stabledrop is (with a payment shown working), why it is
 * different, the price with the way in (the Try Stabledrop menu), and last, who it is for.
 *
 * "Who it's for" comes last on purpose: the visitor is asked to choose only after the page has
 * said what the thing is. Someone who already knows goes straight to Solutions in the menu.
 *
 * ⚠️ IT IS SHORT ON PURPOSE. Every subject has a page of its own now (content/pages), and the
 *    menu links them all from every page. So the homepage states the thing once and points: the
 *    steps are on /how-it-works, the fee table on /pricing, the checkout to try on /demos, the
 *    questions on /faq, the comparison with escrow on /compare. Before adding a section here, ask
 *    whether it is a link to a page that already says it.
 *
 * History: a "what brings you here?" chooser (24-30 Nov 2026), then a long page that carried the
 * steps, a live demo, an estimator, the pricing table and five questions; it was cut to this the
 * day it shipped, once the landing pages made the rest repetition.
 *
 * ⚠️ THE WORDS ARE NOT HERE. Every sentence and link the visitor reads is site/home.json in
 *    conduit-ucpi/site-content (site/home.es.json in Spanish); this file is the layout. A new sentence is a
 *    new field there and in lib/content/siteContent.ts, never a string here.
 *
 * It targets the name and one broad phrase (stablecoin payments with buyer protection), and leaves
 * the searches the hubs are written for to the hubs: two pages chasing one search compete. The
 * phrase is carried by the title and description; the headline leaves "stablecoin" out on purpose
 * (8 Dec 2026) and speaks of payments.
 */

const cardLink = `${card} group flex flex-col gap-2 p-5 h-full hover:border-[color:var(--lt-accent-text)] transition-colors`;

export default function HomeBody({ brand }: HomeBodyProps) {
  const t = usePageT();
  const { hero, why, pricing, audiences, tryLabel } = homeWords(usePageLocale());
  return (
    <main className="flex-1">
      <ScrollyHero
        brand={brand}
        headline={<>{hero.headline} <span className={lt.accentText}>{hero.headlineAccent}</span></>}
        sub={hero.sub}
        primary={<TryMenu label={tryLabel} place="hero" className={lt.btnPrimary} />}
        // The sneaker store, in a new tab: a merchant tries the whole checkout and keeps this page.
        secondary={{ href: hero.demo.href, label: hero.demo.label, newTab: true }}
        belowButtons={<VideoEmbed className="mt-6" caption={hero.videoCaption} subject={t('home.videoSubject')} />}
        right={<EscrowTimeline />}
        showDashboard={false}
      />

      <section id="why" className={`border-t ${lt.border}`} aria-label={t('home.whyAria')}>
        <div className={`${section} py-16`}>
          <Fade>
            <p className={eyebrow}>{why.eyebrow}</p>
            <h2 className={h2}>{why.heading}</h2>
          </Fade>
          <ul className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {why.reasons.map((r) => (
              // No fade wrapper here: it would sit between the grid and the card and stop the four
              // cards stretching to one height.
              <li key={r.title} className={`${card} p-5 flex flex-col`}>
                <h3 className={`text-lg font-semibold leading-snug ${lt.fg}`}>{r.title}</h3>
                <p className={`mt-2 text-sm leading-relaxed ${lt.muted}`}>{r.text}</p>
                <Link href={r.href} className={`mt-auto pt-4 text-sm underline underline-offset-4 ${lt.accentText}`}>{r.link}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="pricing" className={`border-t ${lt.border}`} aria-label={t('home.pricingAria')}>
        <div className={`${section} py-16`}>
          <Fade>
            <div className={`${card} p-8 md:p-12 grid md:grid-cols-2 gap-10 items-center`}>
              <div>
                <p className={eyebrow}>{pricing.eyebrow}</p>
                <p className={`mt-3 text-[5.5rem] leading-none font-medium tracking-tighter ${lt.accentText}`}>{pricing.price}</p>
                <p className={`mt-3 ${lt.muted}`}>{pricing.text}</p>
                <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                  {pricing.links.map((l) => (
                    <Link key={l.href} href={l.href} className={`underline underline-offset-4 ${lt.accentText}`}>{l.label}</Link>
                  ))}
                </div>
              </div>
              <div className="md:text-right">
                <h2 className={`text-3xl font-medium tracking-tight ${lt.fg}`}>{pricing.heading}</h2>
                <p className={`mt-3 text-sm ${lt.muted}`}>{pricing.sub}</p>
                <div className="mt-6 flex flex-wrap md:justify-end gap-3">
                  <TryMenu label={tryLabel} place="pricing" className={lt.btnPrimary} align="right" />
                </div>
              </div>
            </div>
          </Fade>
        </div>
      </section>
      <section id="who-its-for" className={`border-t ${lt.border}`} aria-label={t('home.audiencesAria')}>
        <div className={`${section} py-16`}>
          <Fade>
            <p className={eyebrow}>{audiences.eyebrow}</p>
            <h2 className={h2}>{audiences.heading}</h2>
          </Fade>
          <ul className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {audiences.items.map((a, i) => (
              <li key={a.href}>
                <Fade delay={i * 0.05}>
                  <Link href={a.href} className={cardLink}>
                    <span className={`text-lg font-semibold ${lt.fg}`}>{a.label}</span>
                    <span className={`text-sm leading-relaxed ${lt.muted}`}>{a.text}</span>
                    <span aria-hidden className={`mt-auto pt-2 ${lt.accentText} transition-transform group-hover:translate-x-1`}>&rarr;</span>
                  </Link>
                </Fade>
              </li>
            ))}
          </ul>
        </div>
      </section>

    </main>
  );
}
