import MovedPage from '@/components/MovedPage';
import { useMiscT } from '@/config/locales/pages/misc';

/** The merchant page moved to /for/merchants (content/pages); next.config.js redirects on the box. noindex: the new address is the one to find. */
export default function Moved() {
  const t = useMiscT();
  return <MovedPage to="/for/merchants" relative="../for/merchants/" label={t('moved.label.merchants')} />;
}
