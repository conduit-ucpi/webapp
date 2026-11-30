import { GetStaticProps } from 'next';
import { homePage } from '@/components/home/HomeFrame';
import HomeB from '@/components/home/HomeB';
import { isr } from '@/utils/isr';

// The homepage's variant B under its own address, for comparing the variants. Its canonical is /.
export default homePage(HomeB);

export const getStaticProps: GetStaticProps = async () => ({ props: {}, ...isr(3600) });
