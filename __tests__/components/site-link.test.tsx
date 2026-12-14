/**
 * A link drawn on a Spanish-addressed page (/es/...) leads to the Spanish page where there is
 * one; anywhere else it is the link it always was (15 Dec 2026).
 */
import { render, screen } from '@testing-library/react';
import { PageAddressProvider, SiteLink, usePageAddress, useSiteHref } from '@/components/i18n/PageAddress';

const ES = { locale: 'es' as const, alternate: { en: '/pricing', es: '/es/pricing' }, spanish: ['/', '/faq', '/pricing'] };
const EN = { locale: 'en' as const, alternate: { en: '/pricing', es: '/es/pricing' } };

const hrefOf = (name: string) => screen.getByRole('link', { name }).getAttribute('href');

it('is an ordinary link on a page with no address of its own in two languages', () => {
  render(<SiteLink href="/faq">FAQ</SiteLink>);
  expect(hrefOf('FAQ')).toBe('/faq');
});

it('is an ordinary link on the English page', () => {
  render(<PageAddressProvider address={EN}><SiteLink href="/faq">FAQ</SiteLink></PageAddressProvider>);
  expect(hrefOf('FAQ')).toBe('/faq');
});

it('leads to the Spanish page from a Spanish page, and to the app where there is no Spanish page', () => {
  render(
    <PageAddressProvider address={ES}>
      <SiteLink href="/faq#fees" className="x">FAQ</SiteLink>
      <SiteLink href="/create">Create</SiteLink>
    </PageAddressProvider>,
  );
  expect(hrefOf('FAQ')).toBe('/es/faq#fees');
  expect(screen.getByRole('link', { name: 'FAQ' })).toHaveClass('x');
  expect(hrefOf('Create')).toBe('/create');
});

it('tells a component which page it is on, and where the other language is', () => {
  const Probe = () => {
    const address = usePageAddress();
    const href = useSiteHref();
    return <p>{`${address?.locale} ${address?.alternate.en} ${href('/')}`}</p>;
  };
  render(<PageAddressProvider address={ES}><Probe /></PageAddressProvider>);
  expect(screen.getByText('es /pricing /es')).toBeInTheDocument();
});
