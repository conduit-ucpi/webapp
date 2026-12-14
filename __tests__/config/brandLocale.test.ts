import { BRANDS, DEFAULT_BRAND_ID } from '@/config/brands';
import { resolveLocale } from '@conduit-ucpi/whitelabel-sdk';

/**
 * Our own brand names no language, so a visitor gets the language their browser asks for.
 *
 * A brand's `locale` outranks the browser (resolveLocale): right for a partner with one market,
 * wrong for our own site, where `locale: 'en'` meant nobody was ever shown the Spanish catalogue
 * without typing ?lang=es (found 14 Dec 2026).
 */
describe("the language our own brand shows", () => {
  const brandLocale = BRANDS[DEFAULT_BRAND_ID].locale;

  it('is Spanish for a visitor whose browser asks for Spanish', () => {
    expect(resolveLocale({ search: '', brandLocale, navigatorLocales: ['es-ES', 'es'] }).locale).toBe('es');
  });

  it('is English for a visitor whose browser asks for English', () => {
    expect(resolveLocale({ search: '', brandLocale, navigatorLocales: ['en-GB', 'en'] }).locale).toBe('en');
  });

  it('is still Spanish on a partner brand that names Spanish, whatever the browser asks for', () => {
    expect(resolveLocale({ search: '', brandLocale: BRANDS.cobro.locale, navigatorLocales: ['en-GB'] }).locale).toBe('es');
  });

  // The test site runs as this brand, which is ours too (owner, 14 Dec 2026).
  it('is the browser\'s language on the Conduit UCPI brand as well', () => {
    const locale = BRANDS['conduit-ucpi'].locale;
    expect(resolveLocale({ search: '', brandLocale: locale, navigatorLocales: ['es-ES', 'es'] }).locale).toBe('es');
    expect(resolveLocale({ search: '', brandLocale: locale, navigatorLocales: ['en-GB', 'en'] }).locale).toBe('en');
  });
});
