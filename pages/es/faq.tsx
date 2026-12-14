import { GetStaticProps } from 'next';
import FAQ from '../faq';
import { spanishAddress } from '@/lib/content/spanishAddresses';
import { isr } from '@/utils/isr';

/*
 * The FAQ in Spanish, at /es/faq (15 Dec 2026): the same page as pages/faq.tsx, made Spanish by
 * its address (see pages/es/index.tsx).
 */
export default FAQ;

export const getStaticProps: GetStaticProps = async () => ({ props: { address: spanishAddress('/faq') }, ...isr(86400) });
