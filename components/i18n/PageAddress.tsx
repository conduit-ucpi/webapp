import { ComponentProps, createContext, ReactNode, useContext, useMemo } from 'react';
import Link from 'next/link';
import { inSpanish, PageAddress } from '@/lib/content/addresses';

/**
 * Which address the page being shown is at, for a page that has one in each language
 * (lib/content/addresses.ts). The page says so in its props (`address`, from getStaticProps) and
 * components/ClientOnlyApp puts it here. A page with one address has none, and everything below
 * behaves as it always did.
 */
const Context = createContext<PageAddress | null>(null);

export function PageAddressProvider({ address, children }: { address?: PageAddress | null; children: ReactNode }) {
  return <Context.Provider value={address ?? null}>{children}</Context.Provider>;
}

/** The page's address in each language, or null on a page with one address. */
export const usePageAddress = (): PageAddress | null => useContext(Context);

const same = (href: string) => href;

/** Where a link leads from this page: to the Spanish page, on a Spanish page that has one to go to. */
export function useSiteHref(): (href: string) => string {
  const address = usePageAddress();
  return useMemo(() => {
    if (address?.locale !== 'es' || !address.spanish) return same;
    const spanish = new Set(address.spanish);
    return (href: string) => inSpanish(href, spanish);
  }, [address]);
}

/**
 * next/link for a link to one of our own pages from a page that can be Spanish: the menu, the
 * footers, the homepage, a landing page, an FAQ answer. Use it wherever those draw a link, or a
 * Spanish reader is sent back to English by it.
 */
export function SiteLink({ href, ...rest }: Omit<ComponentProps<typeof Link>, 'href'> & { href: string }) {
  return <Link href={useSiteHref()(href)} {...rest} />;
}
