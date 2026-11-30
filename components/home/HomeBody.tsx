import { useState } from 'react';
import Link from 'next/link';
import Fade from '@/components/ui/Fade';
import EscrowEstimator from '@/components/landing-test/EscrowEstimator';
import EscrowTimeline from '@/components/landing-test/EscrowTimeline';
import DemoButtons from '@/components/landing-test/DemoButtons';
import PricingTabs from '@/components/landing-test/PricingTabs';
import { lt } from '@/components/landing-test/theme';
import { Chapter, CheckoutMock, ScrollyHero, card, eyebrow, h2, section } from '@/components/landing-test/scrolly';
import {
  FAQ_SHORT,
  HOME_AUDIENCES,
  HOME_REASONS,
  HOW_IT_WORKS,
  MAKE_PAYMENT_HREF,
  PRICING_TABS,
  PricingKey,
} from '@/components/landing-test/content';
import type { HomeBodyProps } from './HomeFrame';

/*
 * The homepage's body: what Stabledrop is, a payment shown working, who it is for, why it is
 * different, the checkout to try, the price, and the questions people ask first.
 *
 * It replaced a "what brings you here?" chooser (24–30 Nov 2026) whose seven choices each led to a
 * copy of the page before it, with everything else folded behind "Learn more". The choosing is
 * done by the menu and the hubs now (config/landingPages), so this page says what the thing is
 * before it asks anything, and sends each kind of visitor to their hub from "Who it's for".
 *
 * ⚠️ EVERYTHING HERE IS ON THE PAGE AS SERVED. No section waits for a click or a hover to exist:
 *    the answers under "Questions" are native <details>, in the markup whether open or not.
 *
 * It targets the name and one broad phrase (stablecoin payments with buyer protection), and leaves
 * the searches the hubs are written for to the hubs: two pages chasing one search compete.
 */

const cardLink = `${card} group flex flex-col gap-2 p-5 h-full hover:border-[color:var(--lt-accent-text)] transition-colors`;

export default function HomeBody({ brand }: HomeBodyProps) {
  const [pricing, setPricing] = useState<PricingKey>('card');
  const pricingTab = PRICING_TABS.find((t) => t.key === pricing)!;

  return (
    <main className="flex-1">
      <ScrollyHero
        brand={brand}
        headline={<>Stablecoin payments, <span className={lt.accentText}>held until the date you agree</span></>}
        sub="The buyer pays into a contract, not to the seller. The seller is paid on the date you both agreed. Until then the buyer can dispute; after it, the payment cannot be charged back. Nobody holds the money in between, including us."
        primary={{ href: '/create', label: 'Request payment' }}
        secondary={{ href: '#how-it-works', label: 'See how it works' }}
        right={<EscrowTimeline />}
        showDashboard={false}
      />

      <Chapter
        id="how-it-works"
        label="How it works"
        title="Three steps, and the last one happens by itself."
        ariaLabel="How it works"
        aside={
          <ol className="space-y-4">
            {HOW_IT_WORKS.map((step) => (
              <li key={step.num} className={`${card} p-5`}>
                <p className={`text-xs font-medium ${lt.accentText}`}>{step.num}</p>
                <h3 className={`mt-1 text-lg font-semibold ${lt.fg}`}>{step.title}</h3>
                <p className={`mt-2 text-sm leading-relaxed ${lt.muted}`}>{step.desc}</p>
              </li>
            ))}
          </ol>
        }
      >
        <p className={lt.muted}>The money is committed on day one, so the seller can start. It moves on the payout date, so the buyer can check first.</p>
        <div className="mt-6">
          <Link href="/how-it-works" className={lt.btnSecondary}>Watch a payment happen</Link>
        </div>
      </Chapter>

      <section id="who-its-for" className={`border-t ${lt.border}`} aria-label="Who it is for">
        <div className={`${section} py-20`}>
          <Fade>
            <p className={eyebrow}>Who it&rsquo;s for</p>
            <h2 className={h2}>Pick the one that sounds like you.</h2>
          </Fade>
          <ul className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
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

      <section id="why" className={`border-t ${lt.border}`} aria-label="Why it is different">
        <div className={`${section} py-20`}>
          <Fade>
            <p className={eyebrow}>Why it&rsquo;s different</p>
            <h2 className={h2}>Protection without anyone holding your money.</h2>
          </Fade>
          <ul className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {HOME_REASONS.map((r, i) => (
              <li key={r.title}>
                <Fade delay={i * 0.05}>
                  <div className={`${card} p-5 h-full flex flex-col`}>
                    <h3 className={`text-lg font-semibold leading-snug ${lt.fg}`}>{r.title}</h3>
                    <p className={`mt-2 text-sm leading-relaxed ${lt.muted}`}>{r.text}</p>
                    <Link href={r.href} className={`mt-auto pt-4 text-sm underline underline-offset-4 ${lt.accentText}`}>{r.link}</Link>
                  </div>
                </Fade>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Chapter
        id="demo"
        label="Live demo"
        title="See what a customer sees at checkout."
        ariaLabel="Try the checkout"
        aside={
          <>
            <CheckoutMock />
            <EscrowEstimator />
          </>
        }
      >
        <p className={lt.muted}>This opens the actual checkout, the same one your customers get when they press pay on your site. Under it, an estimator for the fee and what the seller receives.</p>
        <DemoButtons className="mt-6" />
      </Chapter>

      <Chapter
        id="pricing"
        label="Pricing"
        title={pricingTab.title}
        ariaLabel="Pricing"
        aside={<PricingTabs active={pricing} onChange={setPricing} />}
      >
        <p className={`text-[7rem] leading-none font-medium tracking-tighter ${lt.accentText}`}>1%</p>
        <p className={`mt-2 ${lt.muted}`}>{pricingTab.summary}</p>
        <div className="mt-6">
          <Link href="/pricing" className={lt.btnSecondary}>See the full pricing</Link>
        </div>
      </Chapter>

      <section className={`border-t ${lt.border}`} aria-label="Looking for an escrow service">
        <div className={`${section} py-16`}>
          <Fade>
            <div className={`${card} p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6`}>
              <div>
                <h2 className={`text-2xl font-medium tracking-tight ${lt.fg}`}>Looking for an escrow service?</h2>
                <p className={`mt-2 text-sm max-w-2xl leading-relaxed ${lt.muted}`}>
                  {brand} is not an escrow company and never holds your money. It gives you what people go to escrow for, a seller who can see the funds and a buyer who can stop them, with a contract doing the holding. See how it compares on cost and speed.
                </p>
              </div>
              <Link href="/compare" className={lt.btnSecondary}>Compare with escrow</Link>
            </div>
          </Fade>
        </div>
      </section>

      <section id="questions" className={`border-t ${lt.border}`} aria-label="Questions">
        <div className={`${section} py-20 grid lg:grid-cols-12 gap-10`}>
          <div className="lg:col-span-5 min-w-0">
            <Fade>
              <p className={eyebrow}>Questions</p>
              <h2 className={h2}>What people ask first.</h2>
              <div className="mt-6">
                <Link href="/faq" className={lt.btnSecondary}>All the questions</Link>
              </div>
            </Fade>
          </div>
          <div className="lg:col-span-7 min-w-0 space-y-3">
            {FAQ_SHORT.map((item, i) => (
              <details key={item.q} open={i === 0 || undefined} className={`${card} group p-5`}>
                <summary className={`cursor-pointer list-none [&::-webkit-details-marker]:hidden flex items-start justify-between gap-4 font-medium ${lt.fg}`}>
                  <h3 className="text-base font-medium">{item.q}</h3>
                  <span aria-hidden className={`${lt.accentText} transition-transform group-open:rotate-45`}>+</span>
                </summary>
                <p className={`mt-3 text-sm leading-relaxed ${lt.muted}`}>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className={`border-t ${lt.border}`} aria-label="Get started">
        <div className={`${section} py-20`}>
          <Fade>
            <div className={`${card} p-8 md:p-12 text-center`}>
              <h2 className={`text-3xl sm:text-4xl font-medium tracking-tight ${lt.fg}`}>Make your first protected payment.</h2>
              <p className={`mt-3 text-sm ${lt.muted}`}>Sign in with an email address. A $0.001 test payment is free.</p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href="/create" className={lt.btnPrimary}>Request payment</Link>
                <Link href={MAKE_PAYMENT_HREF} className={lt.btnPrimary}>Make payment</Link>
              </div>
            </div>
          </Fade>
        </div>
      </section>
    </main>
  );
}
