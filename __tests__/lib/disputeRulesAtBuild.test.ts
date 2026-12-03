/** @jest-environment node */
import { asPolicyRules, disputeRulesAtBuild } from '@/lib/server/disputeRulesAtBuild';

const SERVED = {
  policySha: '2b8b926f4c20e08f03593209460f05a7d4941545',
  policyCommittedAt: 1790361496,
  policyModified: false,
  buildSha: 'f'.repeat(40),
  sections: [{ number: '3', title: 'Jurisdiction', markdown: 'Text.' }],
};
const json = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body } as Response);

/** The dispute rules fetched while a page is generated, to put in its HTML. */
describe('disputeRulesAtBuild', () => {
  const fetchMock = jest.fn();
  let warn: jest.SpyInstance;
  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock as any;
    warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => warn.mockRestore());

  it('asks the public API in the static export, the address the browser will ask', async () => {
    fetchMock.mockResolvedValueOnce(json(200, SERVED));
    const rules = await disputeRulesAtBuild({ STATIC_EXPORT: 'true', NEXT_PUBLIC_API_BASE_URL: 'https://api.example/', DISPUTE_SERVICE_URL: 'http://dispute:1' } as any);
    expect(fetchMock.mock.calls[0][0]).toBe('https://api.example/api/dispute-rules');
    expect(rules).toEqual(SERVED);
  });

  it('asks disputeservice itself in a server build', async () => {
    fetchMock.mockResolvedValueOnce(json(200, SERVED));
    await disputeRulesAtBuild({ DISPUTE_SERVICE_URL: 'http://dispute:1', NEXT_PUBLIC_API_BASE_URL: 'https://api.example' } as any);
    expect(fetchMock.mock.calls[0][0]).toBe('http://dispute:1/policy/rules');
  });

  it('asks nobody, and gives null, when it has no address', async () => {
    expect(await disputeRulesAtBuild({ STATIC_EXPORT: 'true' } as any)).toBeNull();
    expect(await disputeRulesAtBuild({} as any)).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('never fails the build: after three tries it gives null and says so in the log', async () => {
    fetchMock.mockRejectedValue(new Error('connect ECONNREFUSED'));
    expect(await disputeRulesAtBuild({ DISPUTE_SERVICE_URL: 'http://dispute:1' } as any)).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(warn.mock.calls[0][0]).toContain('NOT put in the page');
  });

  it('tries again after a failure', async () => {
    fetchMock.mockResolvedValueOnce(json(502, {})).mockResolvedValueOnce(json(200, SERVED));
    expect(await disputeRulesAtBuild({ DISPUTE_SERVICE_URL: 'http://dispute:1' } as any)).toEqual(SERVED);
  });

  it('puts only the fields the page uses in the HTML, and refuses another shape', () => {
    expect(asPolicyRules({ ...SERVED, internalNote: 'x', sections: [{ ...SERVED.sections[0], extra: 1 }] })).toEqual(SERVED);
    expect(asPolicyRules({ error: 'unavailable' })).toBeNull();
    expect(asPolicyRules({ ...SERVED, sections: [] })).toBeNull();
    expect(asPolicyRules({ ...SERVED, sections: [{ number: '3', title: 'T' }] })).toBeNull();
    expect(asPolicyRules('<html>')).toBeNull();
  });
});
