import Link from 'next/link';
import { withNodes } from '@conduit-ucpi/whitelabel-sdk';

/**
 * The top of /api-keys and /myAPIAccessCode: what the credential is, and which page has the other
 * one. The two are easily confused (an API key makes payment links that pay its owner; an access
 * code lets an app or an AI assistant use the payment API and MCP server), so each page says so.
 *
 * ⚠️ DRAWN BEFORE SIGN-IN HAS FINISHED TOO. The static site is built with nobody signed in, so the
 *    loading state is all its HTML holds. An agent or a crawler that does not run JavaScript reads
 *    only this, and without it the page is a title and two empty boxes.
 */
export default function CredentialHeader({
  title,
  intro,
  other,
  otherLink,
  otherHref,
}: {
  title: string;
  intro: string;
  /** A sentence with a {link} in it, naming the other credential. */
  other: string;
  otherLink: string;
  otherHref: string;
}) {
  return (
    <>
      <h1 className="text-2xl font-semibold text-secondary-900 dark:text-white mb-1">{title}</h1>
      <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-2">{intro}</p>
      <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-8">
        {withNodes(other, {
          link: (
            <Link href={otherHref} className="underline font-medium">
              {otherLink}
            </Link>
          ),
        })}
      </p>
    </>
  );
}
