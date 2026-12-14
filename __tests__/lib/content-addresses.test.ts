/**
 * Spanish has addresses of its own under /es (15 Dec 2026), so a search engine can read it:
 * /es/pricing beside /pricing. These are the rules for where a link leads from a Spanish page.
 */
import { inSpanish, spanishAddressOf } from '@/lib/content/addresses';

const SPANISH = new Set(['/', '/faq', '/pricing', '/for/merchants']);

it('puts a page under /es, and the homepage at /es itself', () => {
  expect(spanishAddressOf('/pricing')).toBe('/es/pricing');
  expect(spanishAddressOf('/for/merchants')).toBe('/es/for/merchants');
  expect(spanishAddressOf('/')).toBe('/es');
});

describe('a link on a Spanish page', () => {
  it.each([
    ['/pricing', '/es/pricing'],
    ['/', '/es'],
    ['/pricing/', '/es/pricing'],
    ['/faq#fees', '/es/faq#fees'],
    ['/pricing?ref=x#what-you-pay', '/es/pricing?ref=x#what-you-pay'],
  ])('leads to the Spanish page where there is one: %s', (href, expected) => {
    expect(inSpanish(href, SPANISH)).toBe(expected);
  });

  it.each([
    ['/create'], ['/guides/untranslated'], ['/es/pricing'], ['/es'], ['#fees'],
    ['https://example.com/pricing'], ['mailto:info@stabledrop.me'], ['//example.com/pricing'], ['/pricing-old'],
  ])('is left alone where there is none, or it leaves the site: %s', (href) => {
    expect(inSpanish(href, SPANISH)).toBe(href);
  });
});
