import { GetStaticProps } from 'next';
import { homePage } from '@/components/home/HomeFrame';
import HomeBody from '@/components/home/HomeBody';
import { englishAddress } from '@/lib/content/spanishAddresses';
import { isr } from '@/utils/isr';

/*
 * The homepage: the shared frame (components/home/HomeFrame) around its body
 * (components/home/HomeBody). It is served at / itself. Until 30 Nov 2026 a Cloudflare worker
 * answered / with a redirect to one of two variants, /a and /b; both now lead back here.
 */
export default homePage(HomeBody);

// It has a Spanish address too: pages/es/index.tsx.
export const getStaticProps: GetStaticProps = async () => ({ props: { address: englishAddress('/') }, ...isr(3600) });
