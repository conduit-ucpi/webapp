import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePageLocale, usePageT } from '@/config/locales';
import { usePageAddress } from './PageAddress';

/**
 * The way from a page to the same page in the other language, for a page that has an address in
 * each (lib/content/addresses.ts). On a page with one address neither of these draws anything.
 *
 * Each language is named in itself, and the offer of Spanish is made in Spanish: the catalogue
 * entries (language.*) read the same in English and Spanish on purpose.
 */

/** A plain link to the other language's address. It is in the HTML as served, so a crawler follows it. */
export function LanguageSwitch({ className = '', onClick }: { className?: string; onClick?: () => void }) {
  const address = usePageAddress();
  const t = usePageT();
  if (!address) return null;
  const to = address.locale === 'es' ? 'en' : 'es';
  return (
    <Link href={address.alternate[to]} hrefLang={to} lang={to} className={className} onClick={onClick}>
      {t(to === 'es' ? 'language.spanish' : 'language.english')}
    </Link>
  );
}

/**
 * One line across the top of an English page for a visitor whose browser asks for Spanish first.
 *
 * ⚠️ IT OFFERS, IT DOES NOT REDIRECT. Sending a visitor to another address by their browser's
 *    language hides one of the two pages from a search engine, which crawls as one language, and
 *    takes the choice from a person who wanted the English. Decided 15 Dec 2026.
 */
export function SpanishPrompt() {
  const address = usePageAddress();
  const locale = usePageLocale();
  const t = usePageT();
  const [wanted, setWanted] = useState(false);
  useEffect(() => {
    const first = (navigator.languages ?? [navigator.language]).map((tag) => tag.toLowerCase().split(/[-_]/)[0]).find((tag) => tag === 'es' || tag === 'en');
    setWanted(first === 'es');
  }, []);
  if (!address || address.locale !== 'en' || locale !== 'en' || !wanted) return null;
  return (
    <p lang="es" className="w-full px-4 py-2 text-center text-sm bg-secondary-100 dark:bg-secondary-800 text-secondary-700 dark:text-secondary-200">
      {t('language.availableInSpanish')}{' '}
      <Link href={address.alternate.es} hrefLang="es" className="underline font-medium">{t('language.viewInSpanish')}</Link>
    </p>
  );
}
