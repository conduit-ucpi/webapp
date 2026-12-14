import MovedPage from '@/components/MovedPage';
import { useMiscT } from '@/config/locales/pages/misc';

/** /b2b was the /sell page under another name; it now leads to the business hub at /for/b2b. noindex: the new address is the one to find. */
export default function Moved() {
  const t = useMiscT();
  return <MovedPage to="/for/b2b" relative="../for/b2b/" label={t('moved.label.business')} />;
}
