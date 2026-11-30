import { GetStaticProps } from 'next';
import { homePage } from '@/components/home/HomeFrame';
import HomeA from '@/components/home/HomeA';
import { isr } from '@/utils/isr';

// The homepage's variant A under its own address, for comparing the variants. Its canonical is /.
export default homePage(HomeA);

export const getStaticProps: GetStaticProps = async () => ({ props: {}, ...isr(3600) });
