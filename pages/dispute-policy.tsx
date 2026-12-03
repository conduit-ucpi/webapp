import SEO from '@/components/SEO'
import { GetStaticProps } from 'next'
import { isr } from '@/utils/isr';
import { lastTextChangeISO } from '@/lib/server/lastTextChange';
import DisputePolicyText, { DISPUTE_POLICY_FILE } from '@/components/legal/DisputePolicyText';
import { useBrand } from '@conduit-ucpi/whitelabel-sdk';
import { disputeRulesAtBuild } from '@/lib/server/disputeRulesAtBuild';
import { PolicyRules } from '@/types/disputeRules';

export default function DisputePolicy({ dateModified, disputeRules = null }: { dateModified: string; disputeRules?: PolicyRules | null }) {
  const brand = useBrand().name;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": "Dispute Resolution Rules",
    "description": `How disputes work in a ${brand} protected payment: the contract's three-party voting, how the Third Voter is appointed and changed, and how ${brand}'s default Third Voter decides its vote.`,
    "publisher": { "@type": "Organization", "name": brand },
    "dateModified": dateModified
  };

  return (
    <>
      <SEO
        title={`Dispute Resolution Rules | ${brand}`}
        description={`How disputes work in a ${brand} protected payment: three-party voting in the contract, how the Third Voter is appointed and changed, and how ${brand}'s default Third Voter decides its vote.`}
        keywords="escrow dispute, dispute resolution rules, Third Voter, USDC escrow, smart contract dispute"
        canonical="/dispute-policy"
        structuredData={structuredData}
      />
      <div className="min-h-screen bg-white dark:bg-secondary-900 py-12 transition-colors">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <DisputePolicyText rules={disputeRules} />
          </div>
        </div>
      </div>
    </>
  )
}

// Static generation for SEO.
//
// `dateModified` comes from git, so it changes only when the policy's text does; see
// lib/server/lastTextChange.ts for why, and for the file-granularity caveat.
//
// `disputeRules` are sections 6 and 7.1 to 7.3 as served when this runs, so the page's HTML holds
// the whole text; null if the service could not be reached (lib/server/disputeRulesAtBuild.ts).
export const getStaticProps: GetStaticProps = async () => {
  return {
    props: {
      dateModified: lastTextChangeISO(DISPUTE_POLICY_FILE, '2026-10-03'),
      disputeRules: await disputeRulesAtBuild(),
    },
    ...isr(86400), // Revalidate daily
  };
}
