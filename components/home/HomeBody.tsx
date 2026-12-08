import Link from 'next/link';
import Fade from '@/components/ui/Fade';
import EscrowTimeline from '@/components/landing-test/EscrowTimeline';
import { lt } from '@/components/landing-test/theme';
import { ScrollyHero, card, eyebrow, h2, section } from '@/components/landing-test/scrolly';
import VideoEmbed from '@/components/landing-test/VideoEmbed';
import TryMenu from '@/components/layout/TryMenu';
import { DEMO_STORE_HREF, HOME_AUDIENCES, HOME_REASONS, TRY_LABEL } from '@/components/landing-test/content';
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
 * It targets the name and one broad phrase (stablecoin payments with buyer protection), and leaves
 * the searches the hubs are written for to the hubs: two pages chasing one search compete. The
 * phrase is carried by the title and description; the headline leaves "stablecoin" out on purpose
 * (8 Dec 2026) and speaks of payments.
 */

const cardLink = `${card} group flex flex-col gap-2 p-5 h-full hover:border-[color:var(--lt-accent-text)] transition-colors`;

export default function HomeBody({ brand }: HomeBodyProps) {
  return (
    <main className="flex-1">
      <ScrollyHero
        brand={brand}
        headline={<>Payments, <span className={lt.accentText}>held until the date you agree</span></>}
        sub="Designed to be fair for both buyer and seller to deal safely, no trust required. The money is held until a date you both agree: the seller knows it is committed, and the buyer has time to check what they paid for."
        primary={<TryMenu label={TRY_LABEL} place="hero" className={lt.btnPrimary} />}
        // The sneaker store, in a new tab: a merchant tries the whole checkout and keeps this page.
        secondary={{ href: DEMO_STORE_HREF, label: 'Live demo', newTab: true }}
        belowButtons={<VideoEmbed className="mt-6" caption="Watch the checkout your customers see" subject="the checkout" />}
        right={<EscrowTimeline />}
        showDashboard={false}
      />

      <section id="why" className={`border-t ${lt.border}`} aria-label="Why it is different">
        <div className={`${section} py-16`}>
          <Fade>
            <p className={eyebrow}>Why it&rsquo;s different</p>
            <h2 className={h2}>Protection without anyone holding your money.</h2>
          </Fade>
          <ul className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {HOME_REASONS.map((r) => (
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

      <section id="pricing" className={`border-t ${lt.border}`} aria-label="Pricing and getting started">
        <div className={`${section} py-16`}>
          <Fade>
            <div className={`${card} p-8 md:p-12 grid md:grid-cols-2 gap-10 items-center`}>
              <div>
                <p className={eyebrow}>Pricing</p>
                <p className={`mt-3 text-[5.5rem] leading-none font-medium tracking-tighter ${lt.accentText}`}>1%</p>
                <p className={`mt-3 ${lt.muted}`}>Per payment, with a $0.30 minimum. No setup, monthly or chargeback fees, and no network fees to pay.</p>
                <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                  <Link href="/pricing" className={`underline underline-offset-4 ${lt.accentText}`}>See the full pricing</Link>
                  <Link href="/demos" className={`underline underline-offset-4 ${lt.accentText}`}>Try the checkout</Link>
                  <Link href="/faq" className={`underline underline-offset-4 ${lt.accentText}`}>Questions</Link>
                </div>
              </div>
              <div className="md:text-right">
                <h2 className={`text-3xl font-medium tracking-tight ${lt.fg}`}>Make your first protected payment.</h2>
                <p className={`mt-3 text-sm ${lt.muted}`}>Sign in with an email address. A $0.001 test payment is free.</p>
                <div className="mt-6 flex flex-wrap md:justify-end gap-3">
                  <TryMenu label={TRY_LABEL} place="pricing" className={lt.btnPrimary} align="right" />
                </div>
              </div>
            </div>
          </Fade>
        </div>
      </section>
      <section id="who-its-for" className={`border-t ${lt.border}`} aria-label="Who it is for">
        <div className={`${section} py-16`}>
          <Fade>
            <p className={eyebrow}>Who it&rsquo;s for</p>
            <h2 className={h2}>Now pick the one that sounds like you.</h2>
          </Fade>
          <ul className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {HOME_AUDIENCES.map((a, i) => (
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
