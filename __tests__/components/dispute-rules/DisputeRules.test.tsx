import { render } from '@testing-library/react';
import { screen, waitFor } from '@testing-library/dom';
import DisputeRules from '@/components/dispute-rules/DisputeRules';

jest.mock('@conduit-ucpi/whitelabel-sdk', () => ({ useBrand: () => ({ name: 'COBRO' }) }));
import RulesMarkdown, { parseBlocks } from '@/components/dispute-rules/RulesMarkdown';

const json = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body } as Response);
const SHA = '2b8b926f4c20e08f03593209460f05a7d4941545';
const rules = (over: Record<string, unknown> = {}) => ({
  policySha: SHA,
  policyCommittedAt: 1790361496,
  policyModified: false,
  buildSha: 'f'.repeat(40),
  sections: [
    { number: '3', title: 'Jurisdiction — checked before anything else', markdown: 'Answer `OUT_OF_SCOPE` immediately.\n\n### 3a. Unreadable\n\nText.' },
    { number: '4', title: 'The rule, and the cases under it', markdown: '**The last substantive filing that nobody answered carries.**' },
  ],
  ...over,
});

describe('RulesMarkdown', () => {
  it('reads the shapes the policy is written in', () => {
    const blocks = parseBlocks([
      '### 5a. Reasonable steps',
      '',
      'A paragraph that',
      'wraps.',
      '',
      '1. **Email**, where the party has a verified address',
      '   (the user service answers this).',
      '3a. The escrow is above the ceiling.',
      '',
      '- one',
      '- two',
      '',
      '> We intend to release',
      '> this escrow.',
    ].join('\n'));
    expect(blocks).toEqual([
      { kind: 'heading', text: '5a. Reasonable steps' },
      { kind: 'paragraph', text: 'A paragraph that wraps.' },
      { kind: 'list', ordered: true, items: [
        { label: '1', text: '**Email**, where the party has a verified address (the user service answers this).' },
        { label: '3a', text: 'The escrow is above the ceiling.' },
      ] },
      { kind: 'list', ordered: false, items: [{ text: 'one' }, { text: 'two' }] },
      { kind: 'quote', text: 'We intend to release this escrow.' },
    ]);
  });

  it('renders emphasis as elements and markup as plain text, never as HTML', () => {
    const { container } = render(<RulesMarkdown markdown={'**Bold with `code`** and *italic*. <img src=x onerror="alert(1)"> [link](javascript:alert(1))'} />);
    expect(container.querySelector('strong code')?.textContent).toBe('code');
    expect(container.querySelector('em')?.textContent).toBe('italic');
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('a')).toBeNull();
    expect(container.textContent).toContain('<img src=x onerror="alert(1)">');
  });
});

describe('DisputeRules', () => {
  const fetchMock = jest.fn();
  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock as any;
  });

  it('shows the sections disputeservice serves, under the commit that last changed them', async () => {
    fetchMock.mockResolvedValueOnce(json(200, rules()));
    render(<DisputeRules />);
    await waitFor(() => expect(screen.getByTestId('rules-section-3')).toBeTruthy());
    expect(fetchMock.mock.calls[0][0]).toBe('/api/dispute-rules');
    expect(screen.getByText('6.2 Jurisdiction — checked before anything else')).toBeTruthy();
    expect(screen.getByText('The last substantive filing that nobody answered carries.').tagName).toBe('STRONG');
    const version = screen.getByTestId('rules-version');
    expect(version.textContent).toBe(SHA.slice(0, 12));
    expect(version.getAttribute('title')).toBe(SHA);
    expect(version.parentElement?.textContent).toBe(`Rules version ${SHA.slice(0, 12)}, last changed 25 September 2026.`);
  });

  it("shows the visitor's brand where the served text names the default one, and changes nothing else", async () => {
    fetchMock.mockResolvedValueOnce(json(200, rules({
      sections: [{ number: '2a', title: 'What these rules cover', markdown: "These rules decide one thing: how Stabledrop.me's default Third Voter casts its vote." }],
    })));
    render(<DisputeRules />);
    await waitFor(() => expect(screen.getByTestId('rules-section-2a')).toBeTruthy());
    expect(screen.getByTestId('rules-section-2a').textContent).toContain("These rules decide one thing: how COBRO's default Third Voter casts its vote.");
    expect(screen.getByTestId('rules-section-2a').textContent).not.toContain('Stabledrop.me');
  });

  it('says so when the text is not exactly what the version names', async () => {
    fetchMock.mockResolvedValueOnce(json(200, rules({ policyModified: true })));
    render(<DisputeRules />);
    await waitFor(() => expect(screen.getByTestId('rules-version').parentElement?.textContent).toContain('uncommitted changes'));
  });

  it('says the version is unknown rather than inventing one', async () => {
    fetchMock.mockResolvedValueOnce(json(200, rules({ policySha: null, policyCommittedAt: null })));
    render(<DisputeRules />);
    await waitFor(() => expect(screen.getByText('Rules version: unknown.')).toBeTruthy());
  });

  it('shows a plain failure, and no rules, when the service cannot be reached', async () => {
    fetchMock.mockResolvedValueOnce(json(503, { error: 'unavailable' }));
    render(<DisputeRules />);
    await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy());
    expect(screen.queryByTestId('rules-section-3')).toBeNull();
  });
});

describe('DisputeRules with rules put in the page when it was generated', () => {
  const fetchMock = jest.fn();
  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock as any;
  });

  it('shows them at once, with no loading line, so they are in the HTML for a reader without scripts', () => {
    fetchMock.mockReturnValueOnce(new Promise(() => {}));
    const { container } = render(<DisputeRules initial={rules() as any} />);
    expect(screen.getByTestId('rules-section-3')).toBeTruthy();
    expect(screen.getByTestId('rules-version').textContent).toBe(SHA.slice(0, 12));
    expect(container.textContent).not.toContain('Loading the current rules');
  });

  it('is in the server-rendered HTML', () => {
    const html = require('react-dom/server').renderToString(<DisputeRules initial={rules() as any} />);
    expect(html).toContain('The last substantive filing that nobody answered carries.');
    expect(html).not.toContain('Loading the current rules');
  });

  it('replaces them with the current rules once those arrive', async () => {
    const NEWER = 'a'.repeat(40);
    fetchMock.mockResolvedValueOnce(json(200, rules({
      policySha: NEWER,
      sections: [{ number: '3', title: 'Jurisdiction', markdown: 'The newer text.' }],
    })));
    render(<DisputeRules initial={rules() as any} />);
    await waitFor(() => expect(screen.getByTestId('rules-version').textContent).toBe(NEWER.slice(0, 12)));
    expect(screen.getByText('The newer text.')).toBeTruthy();
    expect(screen.queryByTestId('rules-section-4')).toBeNull();
  });

  it('keeps them, under their own version, when the current rules cannot be fetched', async () => {
    fetchMock.mockResolvedValueOnce(json(503, { error: 'unavailable' }));
    render(<DisputeRules initial={rules() as any} />);
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByTestId('rules-section-3')).toBeTruthy();
    expect(screen.getByTestId('rules-version').textContent).toBe(SHA.slice(0, 12));
  });
});
