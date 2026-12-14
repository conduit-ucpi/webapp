import { GetStaticProps } from 'next';
import Home from '../index';
import { spanishAddress } from '@/lib/content/spanishAddresses';
import { isr } from '@/utils/isr';

/*
 * The homepage in Spanish, at /es (15 Dec 2026): the same page as pages/index.tsx. What makes it
 * Spanish is its address (`address` below, read by components/ClientOnlyApp), so the HTML as
 * served is Spanish and a search engine can read it.
 */
export default Home;

export const getStaticProps: GetStaticProps = async () => ({ props: { address: spanishAddress('/') }, ...isr(3600) });
