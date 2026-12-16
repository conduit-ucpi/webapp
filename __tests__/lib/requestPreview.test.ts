/**
 * The public preview of a payment request passes on display terms only, with emails partly hidden
 * whatever contractservice sends (owner's decision, 16 Dec 2026).
 */
import { maskEmail, previewFromBody } from '@/lib/requestPreview';

const SELLER = '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0';

describe('maskEmail', () => {
  it.each([
    ['charlie@gmail.com', 'ch***@gmail.com'],
    ['a@b.co', 'a***@b.co'],
    ['ch***@gmail.com', 'ch***@gmail.com'],
    ['  Dave.Smith@Example.org ', 'Da***@Example.org'],
  ])('%s → %s', (input, expected) => expect(maskEmail(input)).toBe(expected));

  it.each([undefined, null, '', 'not-an-email', '@gmail.com', 'x@', 42, 'createdempty@conduit-ucpi.com', 'NOEMAIL@notsupplied.com'])(
    'shows nothing for %p',
    (input) => expect(maskEmail(input)).toBeUndefined()
  );
});

describe('previewFromBody', () => {
  const body = {
    id: 'req-1',
    amount: 12_500_000,
    currencySymbol: 'USDC',
    description: 'Logo design',
    expiryTimestamp: 1900000000,
    deliveryDisputeWindow: 0,
    sellerAddress: SELLER,
    sellerEmail: 'seller@example.com',
  };

  it('keeps the display terms and hides the seller email', () => {
    expect(previewFromBody(body)).toEqual({ ...body, sellerEmail: 'se***@example.com' });
  });

  it('drops everything it does not list, buyer fields above all', () => {
    const preview = previewFromBody({
      ...body,
      buyerEmail: 'buyer@example.com',
      buyerAddress: '0x1111111111111111111111111111111111111111',
      webhookUrl: 'https://merchant.example/hook',
      notes: ['internal'],
      arbiterAddress: '0x2222222222222222222222222222222222222222',
      arbiterEmail: 'judge@example.com',
      brandId: 'acme',
    });
    expect(Object.keys(preview!).sort()).toEqual(
      ['amount', 'arbiterAddress', 'arbiterEmail', 'brandId', 'currencySymbol', 'deliveryDisputeWindow', 'description', 'expiryTimestamp', 'id', 'sellerAddress', 'sellerEmail'].sort()
    );
    expect(preview!.arbiterEmail).toBe('ju***@example.com');
  });

  it('is not a preview without an id, amount, expiry or seller address', () => {
    expect(previewFromBody(null)).toBeNull();
    expect(previewFromBody('text')).toBeNull();
    for (const missing of ['id', 'amount', 'expiryTimestamp', 'sellerAddress']) {
      const { [missing]: _gone, ...rest } = body as Record<string, unknown>;
      expect(previewFromBody(rest)).toBeNull();
    }
    expect(previewFromBody({ ...body, sellerAddress: 'seller@example.com' })).toBeNull();
    expect(previewFromBody({ ...body, amount: -1 })).toBeNull();
  });
});
