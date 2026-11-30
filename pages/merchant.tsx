import MovedPage from '@/components/MovedPage';

/** The merchant page moved to /for/merchants (config/landingPages); next.config.js redirects on the box. noindex: the new address is the one to find. */
export default function Moved() {
  return <MovedPage to="/for/merchants" relative="../for/merchants/" label="Stabledrop for merchants" />;
}
