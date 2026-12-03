import { PolicyRules } from '@/types/disputeRules';

/**
 * The dispute rules as they stand when a page is generated, to put in its HTML.
 *
 * BUILD TIME ONLY: call it from getStaticProps.
 *
 * Why the HTML carries them: the Dispute Resolution Rules are a legal text, and a reader whose
 * scripts never run (an AI assistant, a search engine, a reader mode, a script blocker) used to
 * get "Loading the current rules…" where sections 6 and 7 belong. The browser still fetches the
 * current rules on top (components/dispute-rules/DisputeRules.tsx), so a signed-in reader sees
 * today's text even from a site built last month.
 *
 * ⚠️ THE COST, accepted on 3 Dec 2026: two builds of the same commit now differ in
 *    /dispute-policy's HTML and data file whenever the policy changed between them. Anything
 *    comparing a rebuild with the live site must expect that page to differ, and can tell why
 *    from the rules version printed in it. The scripts (the part a tamper check is about) are
 *    unaffected: the rules travel as page data, never in a bundle.
 *
 * Where they come from:
 *  - the static export asks the public API it is built to call (NEXT_PUBLIC_API_BASE_URL), the
 *    same address the browser will ask;
 *  - a server build asks disputeservice directly (DISPUTE_SERVICE_URL), which it can reach when
 *    it regenerates the page on the box but not while its image is being built.
 *
 * Never fails a build. Unreachable, or an answer of the wrong shape, gives null; the page then
 * ships as it did before, loading the rules in the browser. The warning is in the build log.
 */

const ATTEMPTS = 3;
const TIMEOUT_MS = 10_000;

function rulesUrl(env: NodeJS.ProcessEnv): string | null {
  const strip = (value: string) => value.replace(/\/$/, '');
  if (env.STATIC_EXPORT === 'true') {
    return env.NEXT_PUBLIC_API_BASE_URL ? `${strip(env.NEXT_PUBLIC_API_BASE_URL)}/api/dispute-rules` : null;
  }
  return env.DISPUTE_SERVICE_URL ? `${strip(env.DISPUTE_SERVICE_URL)}/policy/rules` : null;
}

/** Exactly the fields the page uses, so nothing else the service may one day add reaches the HTML. */
export function asPolicyRules(body: unknown): PolicyRules | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  if (!Array.isArray(b.sections) || b.sections.length === 0) return null;
  const sections = [];
  for (const s of b.sections as Array<Record<string, unknown>>) {
    if (!s || typeof s.number !== 'string' || typeof s.title !== 'string' || typeof s.markdown !== 'string') return null;
    sections.push({ number: s.number, title: s.title, markdown: s.markdown });
  }
  return {
    policySha: typeof b.policySha === 'string' ? b.policySha : null,
    policyCommittedAt: typeof b.policyCommittedAt === 'number' ? b.policyCommittedAt : null,
    policyModified: b.policyModified === true,
    buildSha: typeof b.buildSha === 'string' ? b.buildSha : null,
    sections,
  };
}

export async function disputeRulesAtBuild(env: NodeJS.ProcessEnv = process.env): Promise<PolicyRules | null> {
  const url = rulesUrl(env);
  if (!url) return null;
  let problem = '';
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const rules = asPolicyRules(await response.json());
      if (!rules) throw new Error('not the shape of the dispute rules');
      return rules;
    } catch (error) {
      problem = error instanceof Error ? error.message : String(error);
    }
  }
  console.warn(`⚠️ Dispute rules NOT put in the page: ${url} gave "${problem}" ${ATTEMPTS} times. /dispute-policy will load them in the browser only.`);
  return null;
}
