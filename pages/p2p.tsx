import MovedPage from '@/components/MovedPage';
import { useMiscT } from '@/config/locales/pages/misc';

/** /p2p was the /sell page under another name; it now leads to the private-deals hub at /for/p2p. noindex: the new address is the one to find. */
export default function Moved() {
  const t = useMiscT();
  return <MovedPage to="/for/p2p" relative="../for/p2p/" label={t('moved.label.p2p')} />;
}
