import MovedPage from '@/components/MovedPage';

/** The homepage's working name while it was built. noindex: the new address is the one to find. */
export default function Moved() {
  return <MovedPage to="/" relative="../" label="Stabledrop" />;
}
