import MovedPage from '@/components/MovedPage';

/** The homepage as it was before the chooser, kept for reference; the homepage replaced it. noindex: the new address is the one to find. */
export default function Moved() {
  return <MovedPage to="/" relative="../" label="Stabledrop" />;
}
