import MovedPage from '@/components/MovedPage';

/** /b2b was the /sell page under another name; it now leads to the business hub at /for/b2b. noindex: the new address is the one to find. */
export default function Moved() {
  return <MovedPage to="/for/b2b" relative="../for/b2b/" label="Stabledrop for business" />;
}
