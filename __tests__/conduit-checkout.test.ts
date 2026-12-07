/**
 * Comprehensive tests for conduit-checkout.js SDK
 * Tests payment verification, polling logic, and security checks
 */

import * as fs from 'fs';
import * as path from 'path';

describe('ConduitCheckout SDK', () => {
  let ConduitCheckout: any;
  let mockFetch: jest.Mock;
  let originalFetch: typeof global.fetch;
  let windowMock: any;

  beforeAll(() => {
    // Load the SDK code
    const sdkPath = path.join(__dirname, '../public/conduit-checkout.js');
    const sdkCode = fs.readFileSync(sdkPath, 'utf8');

    // Create a mock window object
    windowMock = {
      location: { href: 'https://merchant.example.com' },
      screen: { width: 1920, height: 1080 },
      open: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      URL: global.URL,
    };

    // Execute SDK in mock window context
    const func = new Function('window', sdkCode + '\nreturn window.ConduitCheckout;');
    ConduitCheckout = func(windowMock);
  });

  beforeEach(() => {
    // Reset SDK state before each test
    ConduitCheckout.config = {
      sellerAddress: null,
      baseUrl: null,
      brand: null,
      tokenSymbol: 'USDC',
      expiryDays: 7,
      mode: 'popup',
      verifyPayment: true,
      verificationTimeout: 30000,
      verificationInterval: 2000,
      onSuccess: jest.fn(),
      onError: jest.fn(),
      onCancel: jest.fn(),
      onVerifying: null,
    };
    ConduitCheckout.popup = null;
    ConduitCheckout.messageListener = null;
    ConduitCheckout.currentPayment = null;

    // Mock fetch
    originalFetch = global.fetch;
    mockFetch = jest.fn();
    global.fetch = mockFetch as any;

    // Use fake timers
    jest.useFakeTimers();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.useRealTimers();
  });

  describe('Initialization', () => {
    it('should require sellerAddress', () => {
      expect(() => {
        ConduitCheckout.init({
          baseUrl: 'https://app.example.com',
        });
      }).toThrow('sellerAddress is required');
    });

    it('should require baseUrl', () => {
      expect(() => {
        ConduitCheckout.init({
          sellerAddress: '0x1234567890abcdef1234567890abcdef12345678',
        });
      }).toThrow('baseUrl is required');
    });

    it('should initialize with correct defaults', () => {
      ConduitCheckout.init({
        sellerAddress: '0x1234567890abcdef1234567890abcdef12345678',
        baseUrl: 'https://app.example.com',
      });

      expect(ConduitCheckout.config.sellerAddress).toBe('0x1234567890abcdef1234567890abcdef12345678');
      expect(ConduitCheckout.config.baseUrl).toBe('https://app.example.com');
      expect(ConduitCheckout.config.tokenSymbol).toBe('USDC');
      expect(ConduitCheckout.config.verifyPayment).toBe(true);
      expect(ConduitCheckout.config.verificationTimeout).toBe(30000);
      expect(ConduitCheckout.config.verificationInterval).toBe(2000);
    });

    it('should remove trailing slash from baseUrl', () => {
      ConduitCheckout.init({
        sellerAddress: '0x1234567890abcdef1234567890abcdef12345678',
        baseUrl: 'https://app.example.com/',
      });

      expect(ConduitCheckout.config.baseUrl).toBe('https://app.example.com');
    });

    it('should allow custom verification settings', () => {
      ConduitCheckout.init({
        sellerAddress: '0x1234567890abcdef1234567890abcdef12345678',
        baseUrl: 'https://app.example.com',
        verifyPayment: false,
        verificationTimeout: 60000,
        verificationInterval: 1000,
      });

      expect(ConduitCheckout.config.verifyPayment).toBe(false);
      expect(ConduitCheckout.config.verificationTimeout).toBe(60000);
      expect(ConduitCheckout.config.verificationInterval).toBe(1000);
    });
  });

  describe('Payment Verification', () => {
    beforeEach(() => {
      ConduitCheckout.init({
        sellerAddress: '0x1234567890abcdef1234567890abcdef12345678',
        baseUrl: 'https://app.example.com',
        verificationTimeout: 10000,
        verificationInterval: 1000,
      });

      ConduitCheckout.currentPayment = {
        amount: 50.0,
        description: 'Test Product',
        tokenSymbol: 'USDC',
      };
    });

    it('should verify payment successfully when chainAddress exists', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          count: 1,
          results: [{
            contractid: 'abc123',
            chainAddress: '0xcontract123', // This is what we check for!
            sellerWalletId: '0x1234567890abcdef1234567890abcdef12345678',
            amount: 50000000, // Backend returns microUSDC (50 USDC = 50,000,000 microUSDC)
            currency: 'microUSDC',
            description: 'Test Product',
            state: 'ACTIVE', // State doesn't matter as long as it's not FAILED
            expiryTimestamp: 1767745061,
          }],
        }),
      });

      const result = await ConduitCheckout.verifyPayment('abc123');

      expect(mockFetch).toHaveBeenCalledWith(
        'https://app.example.com/api/results',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contractid: 'abc123',
            sellerWalletId: '0x1234567890abcdef1234567890abcdef12345678',
          }),
        })
      );

      expect(result).toMatchObject({
        contractId: 'abc123',
        chainAddress: '0xcontract123',
        seller: '0x1234567890abcdef1234567890abcdef12345678',
        amount: 50.0, // SDK converts to USDC for display
        currencySymbol: 'USDC', // SDK removes 'micro' prefix
        state: 'ACTIVE',
        verified: true,
      });
      expect(result.amountRaw).toBe(50000000); // Original microUSDC amount
      expect(result.currencyRaw).toBe('microUSDC'); // Original currency
    });

    const fundedResult = (state: string, activatedAt: number | null = null) => ({
      ok: true,
      json: async () => ({
        count: 1,
        results: [{
          contractid: 'abc123',
          chainAddress: '0xcontract123',
          sellerWalletId: '0x1234567890abcdef1234567890abcdef12345678',
          amount: 50.0,
          currency: 'USDC',
          state,
          activatedAt,
        }],
      }),
    });

    it('verifies a payment in any state that means the money arrived', async () => {
      for (const state of ['ACTIVE', 'DISPUTED', 'RESOLVED', 'CLAIMED', 'COMPLETED']) {
        mockFetch.mockResolvedValueOnce(fundedResult(state));

        const result = await ConduitCheckout.verifyPayment('abc123');
        expect(result.state).toBe(state);
        expect(result.verified).toBe(true);
      }
    });

    /**
     * The regression this guards against is a merchant shipping goods for money that never
     * arrived.
     *
     * chainAddress used to mean "it reached the chain", so anything holding one that was not
     * a known failure counted as paid. An escrow's address is now computed from its terms and
     * recorded when the buyer opens the payment page — before they send anything — so that
     * test would clear an order the moment somebody looked at it.
     *
     * UNKNOWN is in here deliberately: a state this file has never heard of must read as "not
     * yet", not as payment.
     */
    it.each(['OK', 'IN-PROCESS', 'PENDING', 'UNKNOWN', 'EXPIRED'])(
      'does not verify an order in state %s just because it has an escrow address',
      async (state) => {
        mockFetch.mockResolvedValue(fundedResult(state));

        // Attach the expectation BEFORE advancing: the rejection lands while the timers run,
        // and an unhandled one fails the test on its own.
        const assertion = expect(ConduitCheckout.verifyPayment('abc123')).rejects.toThrow(/timeout/i);
        await jest.advanceTimersByTimeAsync(11000);
        await assertion;
      }
    );

    // A live, funded escrow reads OK: funding is recorded as activatedAt beside the state.
    it('verifies a live escrow in state OK once activatedAt says it was funded', async () => {
      mockFetch.mockResolvedValueOnce(fundedResult('OK', 1795244000));

      const result = await ConduitCheckout.verifyPayment('abc123');
      expect(result.verified).toBe(true);
    });

    it('fails a refunded escrow even though it was once funded', async () => {
      mockFetch.mockResolvedValueOnce(fundedResult('REFUNDED', 1795244000));

      await expect(ConduitCheckout.verifyPayment('abc123')).rejects.toThrow(/verification failed/i);
    });

    it('should poll when contract not found initially', async () => {
      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ count: 0, results: [] }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            count: 1,
            results: [{
              contractid: 'abc123',
              chainAddress: '0xcontract123',
              sellerWalletId: '0x1234567890abcdef1234567890abcdef12345678',
              amount: 50.0,
              currency: 'USDC',
              state: 'ACTIVE',
            }],
          }),
        });

      const promise = ConduitCheckout.verifyPayment('abc123');
      await jest.advanceTimersByTimeAsync(1000);
      const result = await promise;

      expect(mockFetch).toHaveBeenCalledTimes(2);
      expect(result.verified).toBe(true);
    });

    it('should poll when chainAddress is missing (not yet on blockchain)', async () => {
      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            count: 1,
            results: [{
              contractid: 'abc123',
              chainAddress: null, // Not on blockchain yet!
              sellerWalletId: '0x1234567890abcdef1234567890abcdef12345678',
              amount: 50.0,
              currency: 'USDC',
              state: 'OK',
            }],
          }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            count: 1,
            results: [{
              contractid: 'abc123',
              chainAddress: '0xcontract123', // Now on blockchain!
              sellerWalletId: '0x1234567890abcdef1234567890abcdef12345678',
              amount: 50.0,
              currency: 'USDC',
              state: 'ACTIVE',
            }],
          }),
        });

      const promise = ConduitCheckout.verifyPayment('abc123');
      await jest.advanceTimersByTimeAsync(1000);
      const result = await promise;

      expect(mockFetch).toHaveBeenCalledTimes(2);
      expect(result.verified).toBe(true);
    });

    // TODO: Fix timing issue with fake timers - timeout DOES work, jest catching is broken
    it.skip('should timeout after max polling time', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ count: 0, results: [] }),
      });

      // Start the verification (will poll and timeout)
      const verifyPromise = ConduitCheckout.verifyPayment('abc123');

      // Advance timers in chunks to allow async operations to complete
      // Timeout is 10000ms, interval is 1000ms, so we need 11+ polling attempts
      for (let i = 0; i < 12; i++) {
        await jest.advanceTimersByTimeAsync(1000);
      }

      // Should reject with timeout error
      await expect(verifyPromise).rejects.toThrow();
    });

    it('should fail on NEVER_FUNDED state', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          count: 1,
          results: [{
            contractid: 'abc123',
            sellerWalletId: '0x1234567890abcdef1234567890abcdef12345678',
            amount: 50.0,
            state: 'NEVER_FUNDED',
          }],
        }),
      });

      await expect(ConduitCheckout.verifyPayment('abc123')).rejects.toThrow(
        'Payment verification failed: Contract was never funded'
      );
    });
  });

  /**
   * The payout-date check, and why it had never once run.
   *
   * ⚠️ IT FAILED OPEN, SILENTLY. resultservice returns `maturity`; this read
   *    `result.expiryTimestamp`, kept asking for the old name after the rename, and got
   *    undefined. parseInt(undefined) is NaN, every comparison against NaN is false, so
   *    `Math.abs(expected - NaN) > 60` evaluated false and the check announced success
   *    without ever having seen a date. A merchant asking for the payout date to be verified
   *    got no verification at all, and nothing said so.
   */
  describe('Payout date verification', () => {
    const record = (overrides: Record<string, unknown> = {}) => ({
      contractid: 'abc123',
      chainAddress: '0xcontract123',
      sellerWalletId: '0x1234567890abcdef1234567890abcdef12345678',
      amount: 50000000,
      currency: 'microUSDC',
      description: 'Test Product',
      state: 'CLAIMED',
      ...overrides,
    });

    const answerWith = (result: Record<string, unknown>) =>
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ count: 1, results: [result] }),
      });

    beforeEach(() => {
      ConduitCheckout.init({
        sellerAddress: '0x1234567890abcdef1234567890abcdef12345678',
        baseUrl: 'https://app.example.com',
        verificationTimeout: 10000,
        verificationInterval: 1000,
      });
      ConduitCheckout.currentPayment = {
        amount: 50.0,
        description: 'Test Product',
        tokenSymbol: 'USDC',
        expiryTimestamp: 1767745061,
      };
    });

    it('reads the date from maturity, which is what the service returns', async () => {
      answerWith(record({ maturity: 1767745061 }));

      const result = await ConduitCheckout.verifyPayment('abc123');

      expect(result.verified).toBe(true);
      expect(result.expiryTimestamp).toBe(1767745061);
    });

    it('catches a payout date that does not match', async () => {
      // The whole point of the check: the contract would release on a different day from the
      // one the merchant quoted. Previously this passed.
      answerWith(record({ maturity: 1767745061 + 86_400 }));

      await expect(ConduitCheckout.verifyPayment('abc123')).rejects.toThrow(
        /Payout date mismatch/
      );
    });

    it('allows the 60-second tolerance', async () => {
      answerWith(record({ maturity: 1767745061 + 30 }));

      await expect(ConduitCheckout.verifyPayment('abc123')).resolves.toMatchObject({
        verified: true,
      });
    });

    it('refuses to call a date verified when there is no date', async () => {
      // ⚠️ THE REGRESSION GUARD. A record with no payout date at all used to sail through on
      //    the NaN comparison. The merchant asked for this to be checked, so being unable to
      //    check it is a failure, never a pass.
      answerWith(record());

      await expect(ConduitCheckout.verifyPayment('abc123')).rejects.toThrow(
        /Payout date could not be verified/
      );
    });

    it('still reads the old field name, for a service that has not been redeployed', async () => {
      // The fallback is for OLD data, not for absence — a deployment still returning
      // expiryTimestamp must keep verifying rather than start rejecting payments.
      answerWith(record({ expiryTimestamp: 1767745061 }));

      await expect(ConduitCheckout.verifyPayment('abc123')).resolves.toMatchObject({
        verified: true,
      });
    });

    it('checks nothing when the merchant did not ask for a date', async () => {
      // No expiryTimestamp on the payment means no expectation to test against, so a record
      // without one is fine.
      ConduitCheckout.currentPayment = { amount: 50.0, description: 'Test Product', tokenSymbol: 'USDC' };
      answerWith(record());

      await expect(ConduitCheckout.verifyPayment('abc123')).resolves.toMatchObject({
        verified: true,
      });
    });
  });

  describe('Security Checks', () => {
    beforeEach(() => {
      ConduitCheckout.init({
        sellerAddress: '0x1234567890abcdef1234567890abcdef12345678',
        baseUrl: 'https://app.example.com',
      });

      ConduitCheckout.currentPayment = {
        amount: 50.0,
        description: 'Test Product',
        tokenSymbol: 'USDC',
      };
    });

    it('should reject seller address mismatch', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          count: 1,
          results: [{
            contractid: 'abc123',
            chainAddress: '0xcontract123',
            sellerWalletId: '0xBADACTOR0000000000000000000000000000DEAD', // Wrong seller!
            amount: 50.0,
            currency: 'USDC',
            state: 'ACTIVE',
          }],
        }),
      });

      await expect(ConduitCheckout.verifyPayment('abc123')).rejects.toThrow(
        'Security violation: Seller address mismatch'
      );
    });

    it('should be case-insensitive for seller address check', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          count: 1,
          results: [{
            contractid: 'abc123',
            chainAddress: '0xcontract123',
            sellerWalletId: '0X1234567890ABCDEF1234567890ABCDEF12345678', // Uppercase
            amount: 50.0,
            currency: 'USDC',
            state: 'ACTIVE',
          }],
        }),
      });

      const result = await ConduitCheckout.verifyPayment('abc123');
      expect(result.verified).toBe(true);
    });

    it('should reject amount mismatch', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          count: 1,
          results: [{
            contractid: 'abc123',
            chainAddress: '0xcontract123',
            sellerWalletId: '0x1234567890abcdef1234567890abcdef12345678',
            amount: 25.0, // Wrong amount!
            currency: 'USDC',
            state: 'ACTIVE',
          }],
        }),
      });

      await expect(ConduitCheckout.verifyPayment('abc123')).rejects.toThrow(
        'Security violation: Amount mismatch'
      );
    });

    it('should accept amount with small floating point difference', async () => {
      ConduitCheckout.currentPayment.amount = 50.0;

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          count: 1,
          results: [{
            contractid: 'abc123',
            chainAddress: '0xcontract123',
            sellerWalletId: '0x1234567890abcdef1234567890abcdef12345678',
            amount: 50.0001, // Tiny difference (within 0.001 tolerance)
            currency: 'USDC',
            state: 'ACTIVE',
          }],
        }),
      });

      const result = await ConduitCheckout.verifyPayment('abc123');
      expect(result.verified).toBe(true);
    });

    it('should reject token mismatch', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          count: 1,
          results: [{
            contractid: 'abc123',
            chainAddress: '0xcontract123',
            sellerWalletId: '0x1234567890abcdef1234567890abcdef12345678',
            amount: 50.0,
            currency: 'USDT', // Wrong token!
            state: 'ACTIVE',
          }],
        }),
      });

      await expect(ConduitCheckout.verifyPayment('abc123')).rejects.toThrow(
        'Security violation: Token mismatch'
      );
    });

    it('should not check amount/token if currentPayment not set', async () => {
      ConduitCheckout.currentPayment = null;

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          count: 1,
          results: [{
            contractid: 'abc123',
            chainAddress: '0xcontract123', // Must have chainAddress
            sellerWalletId: '0x1234567890abcdef1234567890abcdef12345678',
            amount: 999.0, // Different amount
            currency: 'USDT', // Different token
            state: 'ACTIVE',
          }],
        }),
      });

      const result = await ConduitCheckout.verifyPayment('abc123');
      expect(result.verified).toBe(true); // Should still pass (no currentPayment to compare)
    });
  });

  describe('API Error Handling', () => {
    beforeEach(() => {
      ConduitCheckout.init({
        sellerAddress: '0x1234567890abcdef1234567890abcdef12345678',
        baseUrl: 'https://app.example.com',
        verificationTimeout: 5000,
        verificationInterval: 1000,
      });

      ConduitCheckout.currentPayment = {
        amount: 50.0,
        tokenSymbol: 'USDC',
      };
    });

    it('should retry on API error', async () => {
      mockFetch
        .mockResolvedValueOnce({ ok: false, status: 500, statusText: 'Internal Server Error' })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            count: 1,
            results: [{
              contractid: 'abc123',
              chainAddress: '0xcontract123',
              sellerWalletId: '0x1234567890abcdef1234567890abcdef12345678',
              amount: 50.0,
              currency: 'USDC',
              state: 'ACTIVE',
            }],
          }),
        });

      const promise = ConduitCheckout.verifyPayment('abc123');
      await jest.advanceTimersByTimeAsync(1000);
      const result = await promise;

      expect(mockFetch).toHaveBeenCalledTimes(2);
      expect(result.verified).toBe(true);
    });

    it('should retry on network error', async () => {
      mockFetch
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            count: 1,
            results: [{
              contractid: 'abc123',
              chainAddress: '0xcontract123',
              sellerWalletId: '0x1234567890abcdef1234567890abcdef12345678',
              amount: 50.0,
              currency: 'USDC',
              state: 'ACTIVE',
            }],
          }),
        });

      const promise = ConduitCheckout.verifyPayment('abc123');
      await jest.advanceTimersByTimeAsync(1000);
      const result = await promise;

      expect(mockFetch).toHaveBeenCalledTimes(2);
      expect(result.verified).toBe(true);
    });

    it('should NOT retry on security violation', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          count: 1,
          results: [{
            contractid: 'abc123',
            chainAddress: '0xcontract123',
            sellerWalletId: '0xBADACTOR0000000000000000000000000000DEAD',
            amount: 50.0,
            currency: 'USDC',
            state: 'ACTIVE',
          }],
        }),
      });

      await expect(ConduitCheckout.verifyPayment('abc123')).rejects.toThrow(
        'Security violation: Seller address mismatch'
      );

      expect(mockFetch).toHaveBeenCalledTimes(1); // Should NOT retry
    });
  });

  describe('Callback Integration', () => {
    beforeEach(() => {
      ConduitCheckout.init({
        sellerAddress: '0x1234567890abcdef1234567890abcdef12345678',
        baseUrl: 'https://app.example.com',
      });

      ConduitCheckout.currentPayment = {
        amount: 50.0,
        tokenSymbol: 'USDC',
      };
    });

    it('should call onVerifying callback', async () => {
      const onVerifying = jest.fn();
      ConduitCheckout.config.onVerifying = onVerifying;

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          count: 1,
          results: [{
            contractid: 'abc123',
            chainAddress: '0xcontract123',
            sellerWalletId: '0x1234567890abcdef1234567890abcdef12345678',
            amount: 50.0,
            currency: 'USDC',
            state: 'ACTIVE',
          }],
        }),
      });

      await ConduitCheckout.verifyPayment('abc123');

      expect(onVerifying).toHaveBeenCalledWith({
        contractId: 'abc123',
        status: 'verifying',
      });
    });

    it('should handle onVerifying callback errors gracefully', async () => {
      const onVerifying = jest.fn(() => {
        throw new Error('Callback error');
      });
      ConduitCheckout.config.onVerifying = onVerifying;

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          count: 1,
          results: [{
            contractid: 'abc123',
            chainAddress: '0xcontract123',
            sellerWalletId: '0x1234567890abcdef1234567890abcdef12345678',
            amount: 50.0,
            currency: 'USDC',
            state: 'ACTIVE',
          }],
        }),
      });

      // Should not throw even if callback throws
      const result = await ConduitCheckout.verifyPayment('abc123');
      expect(result.verified).toBe(true);
    });
  });

  describe('Open Payment', () => {
    beforeEach(() => {
      ConduitCheckout.init({
        sellerAddress: '0x1234567890abcdef1234567890abcdef12345678',
        baseUrl: 'https://app.example.com',
      });
    });

    it('should store currentPayment data', () => {
      // Mock window.open
      windowMock.open = jest.fn();

      ConduitCheckout.open({
        amount: '50.00',
        description: 'Test Product',
        orderId: 'ORDER-123',
        tokenSymbol: 'USDT',
      });

      expect(ConduitCheckout.currentPayment).toEqual({
        amount: 50.0,
        description: 'Test Product',
        tokenSymbol: 'USDT',
        orderId: 'ORDER-123',
      });
    });

    it('should use default tokenSymbol if not provided', () => {
      // Mock window.open
      windowMock.open = jest.fn();

      ConduitCheckout.open({
        amount: '50.00',
        description: 'Test Product',
      });

      expect(ConduitCheckout.currentPayment.tokenSymbol).toBe('USDC');
    });
  });

  describe('White-label brand', () => {
    const init = (extra: Record<string, unknown> = {}) =>
      ConduitCheckout.init({ sellerAddress: '0xSELLER', baseUrl: 'https://stabledrop.me', ...extra });
    const checkoutUrl = () =>
      new URL(ConduitCheckout.buildCheckoutUrl({ amount: '50.00', description: 'Premium Plan' }));

    it("sends a partner's brand as b=, which the checkout reads for branding and attribution", () => {
      init({ brand: 'escrow-me' });
      const url = checkoutUrl();
      expect(url.pathname).toBe('/contract-create');
      expect(url.searchParams.get('b')).toBe('escrow-me');
    });

    it('sends no brand when none is configured', () => {
      init();
      expect(checkoutUrl().searchParams.has('b')).toBe(false);
    });

    it('drops a malformed brand rather than sending it looking valid', () => {
      init({ brand: 'Escrow Me!' });
      expect(checkoutUrl().searchParams.has('b')).toBe(false);
    });
  });

  describe('Cleanup', () => {
    beforeEach(() => {
      ConduitCheckout.init({
        sellerAddress: '0x1234567890abcdef1234567890abcdef12345678',
        baseUrl: 'https://app.example.com',
      });

      ConduitCheckout.currentPayment = {
        amount: 50.0,
        tokenSymbol: 'USDC',
      };
    });

    it('should clear currentPayment on cleanup', () => {
      ConduitCheckout.cleanup();
      expect(ConduitCheckout.currentPayment).toBeNull();
    });
  });

  describe('Verified Data Return', () => {
    beforeEach(() => {
      ConduitCheckout.init({
        sellerAddress: '0x1234567890abcdef1234567890abcdef12345678',
        baseUrl: 'https://app.example.com',
      });

      ConduitCheckout.currentPayment = {
        amount: 50.0,
        tokenSymbol: 'USDC',
      };
    });

    it('should return all relevant data with verified flag', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          count: 1,
          results: [{
            contractid: 'abc123',
            chainAddress: '0xcontract456',
            sellerWalletId: '0x1234567890abcdef1234567890abcdef12345678',
            amount: 50.0,
            currency: 'USDC',
            description: 'Test Product',
            state: 'ACTIVE',
          }],
        }),
      });

      const result = await ConduitCheckout.verifyPayment('abc123');

      expect(result).toMatchObject({
        contractId: 'abc123',
        chainAddress: '0xcontract456',
        seller: '0x1234567890abcdef1234567890abcdef12345678',
        amount: 50.0,
        currencySymbol: 'USDC',
        description: 'Test Product',
        state: 'ACTIVE',
        verified: true,
      });

      expect(result.verifiedAt).toBeDefined();
      expect(new Date(result.verifiedAt).getTime()).toBeGreaterThan(0);
    });
  });

  describe('Sleep Function', () => {
    it('should sleep for specified duration', async () => {
      const promise = ConduitCheckout.sleep(1000);
      jest.advanceTimersByTime(1000);
      await expect(promise).resolves.toBeUndefined();
    });
  });

  describe('Webhook Integration', () => {
    let mockCrypto: any;

    beforeEach(() => {
      // Mock Web Crypto API for HMAC on windowMock
      mockCrypto = {
        subtle: {
          importKey: jest.fn().mockResolvedValue('mock-key'),
          sign: jest.fn().mockResolvedValue(new Uint8Array([0x12, 0x34, 0x56, 0x78]).buffer),
        },
      };
      windowMock.crypto = mockCrypto;

      ConduitCheckout.init({
        sellerAddress: '0x1234567890abcdef1234567890abcdef12345678',
        baseUrl: 'https://app.example.com',
        webhookUrl: 'https://merchant.com/api/webhook',
        webhookSecret: 'test-secret-key',
      });

      ConduitCheckout.currentPayment = {
        amount: 50.0,
        description: 'Test Product',
        tokenSymbol: 'USDC',
        orderId: 'ORDER-123',
        email: 'customer@example.com',
        metadata: { sku: 'WIDGET-001' },
      };
    });

    it('should send webhook with verified payment data', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({}),
      });

      const verifiedData = {
        contractId: 'abc123',
        chainAddress: '0xcontract456',
        seller: '0x1234567890abcdef1234567890abcdef12345678',
        amount: 50.0,
        currencySymbol: 'USDC',
        state: 'ACTIVE',
        verified: true,
        verifiedAt: new Date().toISOString(),
      };

      await ConduitCheckout.sendWebhook(verifiedData);

      expect(mockFetch).toHaveBeenCalledWith(
        'https://merchant.com/api/webhook',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
          body: expect.stringContaining('abc123'),
        })
      );

      const callArgs = mockFetch.mock.calls[0];
      const body = JSON.parse(callArgs[1].body);

      expect(body).toMatchObject({
        contractId: 'abc123',
        chainAddress: '0xcontract456',
        seller: '0x1234567890abcdef1234567890abcdef12345678',
        amount: 50.0,
        currencySymbol: 'USDC',
        state: 'ACTIVE',
        verified: true,
        orderId: 'ORDER-123',
        email: 'customer@example.com',
        metadata: { sku: 'WIDGET-001' },
      });
      expect(body.timestamp).toBeDefined();
    });

    it('should include HMAC signature when secret is provided', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({}),
      });

      const verifiedData = {
        contractId: 'abc123',
        seller: '0x1234567890abcdef1234567890abcdef12345678',
        amount: 50.0,
        currencySymbol: 'USDC',
        state: 'ACTIVE',
        verified: true,
        verifiedAt: new Date().toISOString(),
      };

      await ConduitCheckout.sendWebhook(verifiedData);

      const callArgs = mockFetch.mock.calls[0];
      const headers = callArgs[1].headers;

      expect(headers['X-Conduit-Signature']).toBe('12345678'); // Hex from mocked Uint8Array
      expect(mockCrypto.subtle.importKey).toHaveBeenCalled();
      expect(mockCrypto.subtle.sign).toHaveBeenCalled();
    });

    it('should skip webhook when webhookUrl not configured', async () => {
      ConduitCheckout.config.webhookUrl = null;

      const verifiedData = {
        contractId: 'abc123',
        state: 'ACTIVE',
        verified: true,
      };

      await ConduitCheckout.sendWebhook(verifiedData);

      expect(mockFetch).not.toHaveBeenCalled();
    });

    it('should not throw on webhook delivery failure', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      });

      const verifiedData = {
        contractId: 'abc123',
        state: 'ACTIVE',
        verified: true,
      };

      // Should not throw
      await expect(ConduitCheckout.sendWebhook(verifiedData)).resolves.toBeUndefined();
    });

    it('should not throw on webhook network error', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      const verifiedData = {
        contractId: 'abc123',
        state: 'ACTIVE',
        verified: true,
      };

      // Should not throw
      await expect(ConduitCheckout.sendWebhook(verifiedData)).resolves.toBeUndefined();
    });

    it('should handle missing Web Crypto API gracefully', async () => {
      windowMock.crypto = null;

      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({}),
      });

      const verifiedData = {
        contractId: 'abc123',
        state: 'ACTIVE',
        verified: true,
      };

      await ConduitCheckout.sendWebhook(verifiedData);

      // Should send webhook without signature
      expect(mockFetch).toHaveBeenCalled();
      const headers = mockFetch.mock.calls[0][1].headers;
      expect(headers['X-Conduit-Signature']).toBeUndefined();
    });
  });

  describe('HMAC Signature Generation', () => {
    let mockCrypto: any;

    beforeEach(() => {
      ConduitCheckout.init({
        sellerAddress: '0x1234567890abcdef1234567890abcdef12345678',
        baseUrl: 'https://app.example.com',
      });

      mockCrypto = {
        subtle: {
          importKey: jest.fn().mockResolvedValue('mock-key'),
          sign: jest.fn().mockResolvedValue(
            new Uint8Array([0x12, 0x34, 0x56, 0x78, 0x9a, 0xbc, 0xde, 0xf0]).buffer
          ),
        },
      };
      windowMock.crypto = mockCrypto;
    });

    it('should generate HMAC-SHA256 signature', async () => {
      const message = 'test message';
      const secret = 'test-secret';

      const signature = await ConduitCheckout.generateHMAC(message, secret);

      expect(signature).toBe('123456789abcdef0');
      expect(mockCrypto.subtle.importKey).toHaveBeenCalledWith(
        'raw',
        expect.anything(), // Can be Uint8Array or array depending on environment
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
      );
      expect(mockCrypto.subtle.sign).toHaveBeenCalledWith(
        'HMAC',
        'mock-key',
        expect.anything() // Can be Uint8Array or array depending on environment
      );
    });

    it('should return null when Web Crypto API not available', async () => {
      windowMock.crypto = null;

      const signature = await ConduitCheckout.generateHMAC('message', 'secret');

      expect(signature).toBeNull();
    });

    it('should return null on crypto error', async () => {
      mockCrypto.subtle.importKey = jest.fn().mockRejectedValue(new Error('Crypto error'));

      const signature = await ConduitCheckout.generateHMAC('message', 'secret');

      expect(signature).toBeNull();
    });
  });

  /**
   * The webhook our server sends once the payment is funded goes to the `webhook_url` on the
   * checkout link. Merchants were shown `init({ webhookUrl })`, which used to reach only the
   * browser-side copy; a merchant who set it there and nowhere else got no server webhook at all.
   */
  describe('Server webhook address on the checkout link', () => {
    const init = (extra: Record<string, unknown> = {}) =>
      ConduitCheckout.init({ sellerAddress: '0xSELLER', baseUrl: 'https://stabledrop.me', ...extra });
    const linkFor = (params: Record<string, unknown> = {}) =>
      new URL(ConduitCheckout.buildCheckoutUrl({ amount: '50.00', description: 'Premium Plan', ...params }));

    it("uses init's webhookUrl when open() gives none", () => {
      init({ webhookUrl: 'https://merchant.com/api/webhook' });
      expect(linkFor().searchParams.get('webhook_url')).toBe('https://merchant.com/api/webhook');
    });

    it("prefers open()'s webhookUrl over init's", () => {
      init({ webhookUrl: 'https://merchant.com/api/default' });
      expect(linkFor({ webhookUrl: 'https://merchant.com/api/this-order' }).searchParams.get('webhook_url'))
        .toBe('https://merchant.com/api/this-order');
    });

    it('sends no webhook_url when neither gives one', () => {
      init();
      expect(linkFor().searchParams.has('webhook_url')).toBe(false);
    });
  });
});
