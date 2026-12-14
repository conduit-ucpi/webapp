import MovedPage from '@/components/MovedPage';
import { useMiscT } from '@/config/locales/pages/misc';

/** A variant of the homepage while two were being compared; there is one homepage now. noindex: the new address is the one to find. */
export default function Moved() {
  const t = useMiscT();
  return <MovedPage to="/" relative="../" label={t('moved.label.home')} />;
}
