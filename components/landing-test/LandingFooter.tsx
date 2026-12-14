// A link that stays in Spanish on a Spanish page (/es/...).
import { SiteLink as Link } from '@/components/i18n/PageAddress';
import { usePageLocale } from '@/config/locales';
import { siteIn } from '@/lib/content/site';
import { lt } from './theme';
import { openConsentSettings } from '@/lib/consent';

interface Props {
  className?: string;
  brand: string;
}

/** The homepage's footer: its line and links are site/footer.json in conduit-ucpi/site-content (site/footer.landing.es.json in Spanish). */
export default function LandingFooter({ className = '', brand }: Props) {
  const { line, links, cookieSettings } = siteIn(usePageLocale()).landingFooter;
  return (
    <footer className={`border-t ${lt.border} ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <p className={`text-xs ${lt.muted}`}>
          {line.split('{brand}').join(brand)}
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-xs">
          {links.map((l) => (
            <li key={l.href}>
              {l.external || l.href.startsWith('mailto:') ? (
                <a
                  href={l.href}
                  {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className={`${lt.muted} hover:text-[color:var(--lt-fg)] transition-colors`}
                >
                  {l.label}
                </a>
              ) : (
                <Link href={l.href} className={`${lt.muted} hover:text-[color:var(--lt-fg)] transition-colors`}>
                  {l.label}
                </Link>
              )}
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={openConsentSettings}
              className={`${lt.muted} hover:text-[color:var(--lt-fg)] transition-colors`}
            >
              {cookieSettings}
            </button>
          </li>
        </ul>
      </div>
    </footer>
  );
}
