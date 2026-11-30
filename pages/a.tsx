import MovedPage from '@/components/MovedPage';

/** A variant of the homepage while two were being compared; there is one homepage now. noindex: the new address is the one to find. */
export default function Moved() {
  return <MovedPage to="/" relative="../" label="Stabledrop" />;
}
