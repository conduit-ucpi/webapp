import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_LOCALE,
  Locale,
  LocaleResolution,
  resolveLocale,
} from './resolveLocale';
import { CATALOGUES, MessageKey } from './messages';
import { interpolate } from './interpolate';
import { sanitizeOverrides } from './messageOverrides';

/**
 * Locale resolution and message lookup.
 *
 * Sits under BrandProvider, because the brand supplies the default locale — a
 * partner serving Venezuela sets locale: 'es' and their visitors get Spanish
 * without a query parameter.
 *
 * Resolution runs in an effect, not during the first render. `navigator` does
 * not exist on the server, so translating on first paint would make the client
 * disagree with the pre-rendered HTML and React would discard the tree. Same
 * constraint as the brand: match the server, then update.
 */

export type TranslateFn = (key: MessageKey, vars?: Record<string, string | number>) => string;

interface I18nContextValue {
  locale: Locale;
  source: LocaleResolution['source'];
  t: TranslateFn;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export interface I18nProviderProps {
  children: React.ReactNode;
  /** Usually the active brand's `locale`. */
  brandLocale?: string | null;
  /** The active brand's rewording of catalogue strings, per locale. See messageOverrides.ts. */
  messageOverrides?: Partial<Record<string, Record<string, string>>> | null;
  /**
   * For a page that has an address in each language (/pricing and /es/pricing): the language of
   * the address being shown. 'es' is Spanish from the first render, server included, whatever
   * the browser or the brand says: that is what puts Spanish in the HTML a search engine reads.
   * 'en' no longer follows the browser, because the Spanish has its own address; a brand's
   * locale and ?lang= still apply. Leave it out on a page with one address.
   */
  pageLocale?: Locale | null;
}

const SPANISH_PAGE: LocaleResolution = { locale: 'es', source: 'page' };

export function I18nProvider({ children, brandLocale, messageOverrides, pageLocale }: I18nProviderProps) {
  const [resolved, setResolution] = useState<LocaleResolution>({
    locale: DEFAULT_LOCALE,
    source: 'default',
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const next = resolveLocale({
      search: window.location.search,
      brandLocale,
      // An English address does not follow the browser: its Spanish is at another address.
      navigatorLocales: pageLocale === 'en' ? [] : navigator.languages ?? [navigator.language],
    });
    // Before the re-render, not after it: date formatters read <html lang> during render
    // (utils/datetime displayLocale), so it must already be right when the translated
    // tree paints, or dates stay English for one render while the copy is Spanish.
    document.documentElement.lang = pageLocale === 'es' ? 'es' : next.locale;
    setResolution((prev) =>
      prev.locale === next.locale && prev.source === next.source ? prev : next
    );
  }, [brandLocale, pageLocale]);

  // Not from state: a Spanish address is Spanish in the very first render, the server's included.
  const resolution = pageLocale === 'es' ? SPANISH_PAGE : resolved;

  // Reflect the language on <html> so screen readers announce the right voice
  // and CSS can hook onto it.
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = resolution.locale;
  }, [resolution.locale]);

  const value = useMemo<I18nContextValue>(() => {
    const catalogue = CATALOGUES[resolution.locale] ?? CATALOGUES[DEFAULT_LOCALE];
    const { accepted, rejected } = sanitizeOverrides(
      messageOverrides?.[resolution.locale],
      catalogue as Record<string, string>
    );
    if (rejected.length && process.env.NODE_ENV !== 'production') {
      console.warn(`[i18n] brand message overrides dropped for '${resolution.locale}':`, rejected);
    }
    const t: TranslateFn = (key, vars) => {
      // Falling back to English is better than rendering a key at someone, and
      // the Catalogue type means a missing translation is a compile error
      // rather than something discovered here.
      const template = accepted[key] ?? catalogue[key] ?? CATALOGUES[DEFAULT_LOCALE][key] ?? key;
      return interpolate(template, vars);
    };
    return { locale: resolution.locale, source: resolution.source, t };
  }, [resolution, messageOverrides]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/**
 * Translate.
 *
 * Falls back to the English catalogue outside the provider rather than
 * throwing. The contrast with useBrand() is deliberate: rendering our colours
 * inside a partner's app is a wrong-looking page worth failing loudly over,
 * whereas a missing I18nProvider just means English — the source language, and
 * never wrong, only untranslated.
 *
 * It also keeps translated components renderable on their own, which unit tests
 * and any consumer mounting one in isolation both rely on.
 */
export function useT(): TranslateFn {
  const ctx = useContext(I18nContext);
  if (ctx) return ctx.t;
  return (key, vars) => interpolate(CATALOGUES[DEFAULT_LOCALE][key] ?? key, vars);
}

export function useLocale(): Locale {
  return useContext(I18nContext)?.locale ?? DEFAULT_LOCALE;
}
