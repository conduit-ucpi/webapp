import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';
import { ethers } from 'ethers';
import { useConfig } from '@/components/auth/ConfigProvider';
import { useAuth } from '@/components/auth';
import { useToast } from '@/components/ui/Toast';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { Wizard, WizardStep, WizardNavigation, WizardStep as Step } from '@/components/ui/Wizard';
import {
  isValidEmail,
  isValidDescription,
  isValidAmount,
  isValidBuyerIdentifier,
  isValidWalletAddress,
  toMicroUSDC,
  formatUSDC,
  formatDateTimeWithTZ,
  getDefaultTimestamp
} from '@/utils/validation';
import {
  MIN_AMOUNT,
  TEST_AMOUNT,
  formatUsd,
  isAllowedAmount,
  parseAmount,
} from '@/utils/escrowFees';
import ReleaseDateField from '@/components/contracts/ReleaseDateField';
import AdvancedOptions from '@/components/contracts/AdvancedOptions';
import PaymentTermsForm from '@/components/contracts/PaymentTermsForm';
import type { FeePayer } from '@/components/contracts/FeePayerToggle';
import { useFeeQuote } from '@/hooks/useFeeQuote';
import { convertibleFrom } from '@/lib/stablecoinSwap';
import CreateProgressSteps from '@/components/contracts/CreateProgressSteps';
import { useDeliveryTerms } from '@/hooks/useDeliveryTerms';
import ReviewRequest from '@/components/contracts/ReviewRequest';
import SendRequestScreen from '@/components/contracts/SendRequestScreen';
import { useTokenBalance } from '@/hooks/useTokenBalance';
import { getNetworkName } from '@/utils/networkUtils';
import { useSimpleEthers } from '@/hooks/useSimpleEthers';
import { useGroupRef } from '@/lib/groupRef';
import { emailsEqual } from '@/utils/address';
import { useT } from '../../i18n';
import type { MessageKey } from '../../i18n';
import { useBrandedHref, usePartnerBrand, useShareableUrl } from '../../theme';
import { attachAnalyticsClientId } from '../../lib/analyticsClientId';

interface CreateContractForm {
  buyerEmail: string;
  buyerType: 'email' | 'farcaster';
  buyerFid?: number;
  amount: string;
  payoutTimestamp: number;
  description: string;
  arbiterAddress: string;
}

interface FormErrors {
  buyerEmail?: string;
  amount?: string;
  expiry?: string;
  description?: string;
  arbiterAddress?: string;
}

// Amount, timing and description now share one screen ("Request a Payment"),
// matching the Connect / Payment Terms / Complete & Send journey.
// Catalogue keys, not sentences — a module constant cannot call a hook. They are
// translated below before being handed to Wizard, which stays locale-agnostic
// and simply renders the strings it is given.
const stepKeys: { id: string; title: MessageKey; description: MessageKey }[] = [
  {
    id: 'payment',
    title: 'wizard.stepTerms',
    description: 'wizard.stepTermsDetail'
  },
  {
    id: 'review',
    title: 'wizard.stepReview',
    description: 'wizard.stepReviewDetail'
  }
];

export default function CreateContractWizard() {
  const t = useT();
  const brandedHref = useBrandedHref();
  const shareable = useShareableUrl();
  // Recorded on the contract: the white-label partner it was created under.
  const brandId = usePartnerBrand()?.id;
  const groupRef = useGroupRef();

  // Translated here rather than inside Wizard: Wizard is shared with callers
  // that pass their own already-worded steps, so it must not assume keys.
  const steps: Step[] = useMemo(
    () => stepKeys.map((s) => ({ ...s, title: t(s.title), description: t(s.description) })),
    [t]
  );
  const router = useRouter();
  const { config } = useConfig();
  const { user, authenticatedFetch, refreshUserData, isConnected, address } = useAuth();
  const { showToast } = useToast();

  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [hasAttemptedUserFetch, setHasAttemptedUserFetch] = useState(false);
  const [createdContractId, setCreatedContractId] = useState<string | null>(null);
  const [showSuccessScreen, setShowSuccessScreen] = useState(false);
  const [paymentLinkCopied, setPaymentLinkCopied] = useState(false);

  const [form, setForm] = useState<CreateContractForm>({
    buyerEmail: '',
    buyerType: 'email',
    buyerFid: undefined,
    amount: '',
    payoutTimestamp: getDefaultTimestamp(),
    description: '',
    arbiterAddress: ''
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isInstantPayment, setIsInstantPayment] = useState(false);
  /**
   * Delivery mode: held until the seller marks it as delivered. The payment is created with the
   * contract's shortest dispute window and no payout date: its backstop is set when a buyer
   * opens the link. Never together with an instant payment.
   */
  const [deliveryMode, setDeliveryMode] = useState(false);
  const deliveryTerms = useDeliveryTerms();
  // The buyer is no longer identified by email on the create screen - the
  // request is delivered by share link instead - so this defaults on. The
  // existing gates then skip buyer-email validation and the submit path
  // already handles the no-email case.
  const [noBuyerEmail, setNoBuyerEmail] = useState(true);
  const [selectedTokenSymbol, setSelectedTokenSymbol] = useState<string>(
    config?.defaultTokenSymbol || config?.tokenSymbol || 'USDC'
  );

  // Determine available tokens based on config
  const availableTokens = config?.supportedTokens && config.supportedTokens.length > 0
    ? config.supportedTokens.filter(t => t.enabled !== false)
    : (config?.usdcDetails || config?.usdcContractAddress
        ? [config.usdcDetails || { symbol: 'USDC', address: config.usdcContractAddress }]
        : []);

  // Token balance (read-only), shown on the Request a Payment screen. Same
  // pattern as contract-create/contract-pay - the hook itself also requires
  // address + tokenAddress before it fetches.
  const { getTokenBalance } = useSimpleEthers();
  const selectedTokenAddress = availableTokens.find(t => t.symbol === selectedTokenSymbol)?.address;

  /**
   * "Who pays the fee?" — the seller ('me', as it always was) or the buyer ('them'). The fee always
   * comes out of the escrow amount; with the buyer paying, what was typed is what the seller is to
   * receive, and the request is made for the escrow amount the factory's quote gives (the buyer
   * pays that). Never worked out here.
   */
  const [feePayer, setFeePayer] = useState<FeePayer>('me');
  const typedAmount = parseAmount(form.amount);
  const buyerPaysFee = feePayer === 'them' && typedAmount !== null && typedAmount >= MIN_AMOUNT;
  const buyerPaysFeeQuote = useFeeQuote(buyerPaysFee ? typedAmount : null, selectedTokenSymbol, 'sellerReceives');
  /** What the request is made for, and what the buyer pays. Empty while the quote is coming. */
  const escrowAmount = !buyerPaysFee
    ? form.amount
    : buyerPaysFeeQuote.state === 'quoted' && buyerPaysFeeQuote.escrowAmount
      ? buyerPaysFeeQuote.escrowAmount
      : '';
  const { tokenBalance, isLoadingBalance } = useTokenBalance({
    enabled: !!config?.rpcUrl,
    address,
    tokenAddress: selectedTokenAddress,
    getTokenBalance,
  });

  // Fetch user data when wallet connects (lazy auth will trigger automatically if needed)
  useEffect(() => {
    const fetchUserData = async () => {
      // Only fetch once per session
      if (hasAttemptedUserFetch) {
        return;
      }

      // Only fetch if wallet is connected
      if (!isConnected && !address) {
        return;
      }

      // If we already have user data, no need to fetch
      if (user) {
        return;
      }

      console.log('🔧 CreateContractWizard: Fetching user data (lazy auth will trigger if needed)');
      setHasAttemptedUserFetch(true);

      try {
        // This will trigger lazy auth automatically if no session exists
        await refreshUserData?.();
        console.log('🔧 CreateContractWizard: User data loaded successfully');
      } catch (error) {
        // If it fails, that's OK - we'll proceed without user data
        console.log('🔧 CreateContractWizard: Could not load user data, proceeding without it');
      }
    };

    fetchUserData();
    // NOTE: refreshUserData is intentionally NOT a dependency — recreated on
    // every auth step, so including it re-fires this effect mid-auth and drives
    // a re-render/re-auth storm. The hasAttemptedUserFetch/isConnected/address/
    // user guards make this a one-shot fetch. See contract-pay.tsx.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConnected, address, user, hasAttemptedUserFetch]);

  // Generate payment URL for in-person QR code
  // Generate payment link for created contract
  const generateContractPaymentLink = (): string => {
    if (!createdContractId) return '';
    // On the partner's site when it frames ours, else this one.
    return shareable(brandedHref(`/contract-pay?contractId=${createdContractId}`));
  };

  // Copy to clipboard. `kind` only affects wording — the send screen decides
  // whether that's the bare link or the full message.
  const handleCopyPaymentLink = async (
    text?: string,
    kind: 'link' | 'message' = 'link'
  ) => {
    const payload = text ?? generateContractPaymentLink();
    if (!payload) return;

    try {
      await navigator.clipboard.writeText(payload);
      setPaymentLinkCopied(true);
      setTimeout(() => setPaymentLinkCopied(false), 3000);
      showToast({
        type: 'success',
        title: kind === 'message' ? t('wizard.messageCopied') : t('wizard.linkCopied'),
        message:
          kind === 'message'
            ? t('wizard.messageCopiedDetail')
            : t('wizard.linkCopiedDetail')
      });
    } catch (error) {
      console.error('Failed to copy link:', error);
      showToast({
        type: 'error',
        title: t('wizard.copyFailed'),
        message: t('wizard.copyFailedDetail')
      });
    }
  };

  // Handle in-person QR code generation
  // Validation for each step
  const validateStep = (step: number): boolean => {
    const newErrors: FormErrors = {};
    
    switch (step) {
      case 0: // Basic Details
        // Use SDK utils if available, otherwise fall back to local validation
        const descriptionValidator = isValidDescription;

        // Only validate buyer email if NOT instant payment AND NOT noBuyerEmail (email not needed for QR payments or manual notification)
        if (!isInstantPayment && !noBuyerEmail) {
          // Validate buyer identifier (email or Farcaster handle)
          const buyerValidation = isValidBuyerIdentifier(form.buyerEmail);
          if (!buyerValidation.isValid) {
            newErrors.buyerEmail = buyerValidation.error || t('err.invalidBuyer');
          } else {
            // Check if buyer and seller are the same person
            const buyerIdentifier = form.buyerEmail.trim();

            // Check if buyer email matches seller email (case-insensitive)
            if (user?.email && emailsEqual(buyerIdentifier, user.email)) {
              newErrors.buyerEmail = t('validation.payToYourself', {
                buyer: buyerIdentifier,
                seller: user.email,
              });
            }

            // Check if buyer looks like a wallet address and matches seller wallet (case-insensitive)
            if (user?.walletAddress && isValidWalletAddress(buyerIdentifier)) {
              if (buyerIdentifier.toLowerCase() === user.walletAddress.toLowerCase()) {
                newErrors.buyerEmail = `You cannot create a payment request to yourself. The buyer wallet address matches your connected wallet.`;
              }
            }
          }
        }

        if (!descriptionValidator(form.description)) {
          newErrors.description = t('wizard.errDescription');
        }

        // Validate the optional Third Voter (advanced field): a wallet address or an email.
        // If blank/whitespace-only: skip — this is an optional override.
        // An email is resolved to that person's wallet by contractservice when the request is
        // stored (it is part of the escrow's address, so it must be a wallet before any quote).
        {
          const trimmedArbiter = form.arbiterAddress.trim();
          if (trimmedArbiter.length > 0 && !isValidWalletAddress(trimmedArbiter) && !isValidEmail(trimmedArbiter)) {
            newErrors.arbiterAddress = t('wizard.errArbiter');
          }
        }
        // Falls through: amount and timing are on this same screen now.
        
        // Use SDK utils if available, otherwise fall back to local validation
        const amountValidator = isValidAmount;

        if (!amountValidator(form.amount)) {
          newErrors.amount = t('wizard.errAmount');
        } else {
          // isValidAmount only checks "> 0". The contract also enforces a
          // floor, with the test amount as the sole exemption — without this
          // the guidance under the field would state a rule the form ignores.
          const parsedAmount = parseAmount(form.amount);
          if (parsedAmount !== null && !isAllowedAmount(parsedAmount)) {
            newErrors.amount = t('validation.amountRange', {
              min: formatUsd(MIN_AMOUNT),
              test: TEST_AMOUNT,
            });
          }
        }

        // Delivery mode has no date to check, but cannot be created without the contract's own
        // figures: the window it sends is the contract's minimum, read, never assumed.
        if (deliveryMode && !isInstantPayment) {
          if (deliveryTerms.state !== 'read') newErrors.expiry = t('release.deliveryUnavailable');
        } else if (!isInstantPayment) {
          // Only validate timestamp if not instant payment
          const now = Math.floor(Date.now() / 1000);
          const oneYearFromNow = now + (365 * 24 * 60 * 60);

          if (!form.payoutTimestamp || form.payoutTimestamp <= 0) {
            newErrors.expiry = t('wizard.errDate');
          } else if (form.payoutTimestamp <= now) {
            newErrors.expiry = t('wizard.errPast');
          } else if (form.payoutTimestamp > oneYearFromNow) {
            newErrors.expiry = t('wizard.errTooFar');
          }
        }
        break;
        
      case 1: // Review - everything was validated on the form screen
        return validateStep(0);
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < steps.length - 1) {
        setCurrentStep(currentStep + 1);
      } else {
        handleSubmit();
      }
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      // Clear errors when going back
      setErrors({});
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(2) || !config || !user) return;

    setIsLoading(true);
    
    try {
      if (availableTokens.length === 0) {
        throw new Error(t('err.noTokens'));
      }

      const selectedToken = availableTokens.find(t => t.symbol === selectedTokenSymbol);
      if (!selectedToken?.address) {
        throw new Error(t('err.tokenNotConfigured', { token: selectedTokenSymbol }));
      }

      if (!user.walletAddress) {
        throw new Error(t('err.noWalletAddress'));
      }
      
      // ⚠️ THROUGH ap2service, THE SAME SERVICE THAT TAKES THE PAYMENT. It stores the request in
      //    contractservice as this seller, with no buyer: whoever opens the link and pays first
      //    becomes the buyer. (The email and Farcaster buyer modes are unreachable — noBuyerEmail
      //    is always true — and this endpoint does not take a buyer.)
      const paymentRequest = {
        // Token base units, which for a 6-decimal token are contractservice's micro-units.
        amount: toMicroUSDC(parseFloat(escrowAmount)),
        token_symbol: selectedTokenSymbol,
        description: form.description,
        // Zero is EscrowContract's instant-transfer sentinel: the deposit pays
        // the seller in the same transaction instead of funding an escrow.
        // In delivery mode, 0 as well: nobody picks the backstop (ap2service sets it).
        expiry_timestamp: isInstantPayment || deliveryMode ? 0 : form.payoutTimestamp,
        // The contract's shortest window, as read. 0: not in delivery mode.
        delivery_dispute_window:
          deliveryMode && !isInstantPayment && deliveryTerms.state === 'read' ? deliveryTerms.minDisputeWindowSeconds : 0,
        ...(brandId ? { brand: brandId } : {}),
        // The group link the seller came through: attribution only.
        ...(groupRef ? { ref: groupRef } : {}),
        // A wallet goes checksummed; an email goes as typed (lower-cased), for contractservice to resolve.
        ...(form.arbiterAddress.trim()
          ? {
              arbiter: isValidWalletAddress(form.arbiterAddress.trim())
                ? ethers.getAddress(form.arbiterAddress.trim())
                : form.arbiterAddress.trim().toLowerCase()
            }
          : {})
      };

      if (!authenticatedFetch) {
        throw new Error(t('err.notAuthenticated'));
      }
      const response = await authenticatedFetch('/api/ap2/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paymentRequest)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        // ap2service says why in `detail`; the proxy's own refusals use `error`.
        const reason = typeof errorData.detail === 'string' ? errorData.detail : errorData.error;
        throw new Error(reason || t('err.createFailed'));
      }

      const responseData = await response.json();
      const contractId = responseData.request_id;
      // The seller started this payment: the purchase event at funding is credited to their visit.
      if (contractId) void attachAnalyticsClientId(contractId, authenticatedFetch);

      setCreatedContractId(contractId);
      setShowSuccessScreen(true);

      showToast({
        type: 'success',
        title: t('wizard.created'),
        message: isInstantPayment
          ? t('wizard.qrReady')
          : noBuyerEmail
            ? t('wizard.linkReady')
            : t('wizard.emailWillReceive', { email: form.buyerEmail })
      });
    } catch (error: any) {
      console.error('Contract creation failed:', error);
      showToast({
        type: 'error',
        title: t('wizard.createFailed'),
        message: error.message || t('wizard.genericError')
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Step content renderers
  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <WizardStep children={
            <>
              <h2 className="text-2xl sm:text-3xl font-semibold text-secondary-900 dark:text-white mb-6 text-center">
                {t('wizard.title')}
              </h2>
              <PaymentTermsForm
                amount={form.amount}
                onAmountChange={(amount) => setForm(prev => ({ ...prev, amount }))}
                payoutTimestamp={form.payoutTimestamp}
                onPayoutTimestampChange={(payoutTimestamp) => setForm(prev => ({ ...prev, payoutTimestamp }))}
                instantPayment={isInstantPayment}
                onInstantPaymentChange={setIsInstantPayment}
                deliveryMode={deliveryMode}
                onDeliveryModeChange={setDeliveryMode}
                deliveryTerms={deliveryTerms}
                description={form.description}
                onDescriptionChange={(description) => setForm(prev => ({ ...prev, description }))}
                arbiterAddress={form.arbiterAddress}
                onArbiterChange={(arbiterAddress) => setForm(prev => ({ ...prev, arbiterAddress }))}
                errors={errors}
                feePayer={feePayer}
                onFeePayerChange={setFeePayer}
                buyerPaysFeeQuote={buyerPaysFee ? buyerPaysFeeQuote : undefined}
                tokenSymbol={selectedTokenSymbol}
                tokenOptions={availableTokens.map(t => t.symbol)}
                onTokenChange={setSelectedTokenSymbol}
                payableWith={convertibleFrom(config?.chainId, selectedTokenSymbol)}
                networkLabel={config ? getNetworkName(config.chainId) : undefined}
                balanceText={isLoadingBalance ? undefined : `Balance: ${tokenBalance} ${selectedTokenSymbol}`}
              />
            </>
          } />
        );


      case 1:
        return (
          <WizardStep children={
            <ReviewRequest
              amount={escrowAmount}
              extraRows={buyerPaysFee ? [{ label: t('amount.youReceive'), value: `${form.amount} ${selectedTokenSymbol}` }] : undefined}
              tokenSymbol={selectedTokenSymbol}
              networkLabel={config ? getNetworkName(config.chainId) : undefined}
              description={form.description}
              payoutTimestamp={form.payoutTimestamp}
              isInstantPayment={isInstantPayment}
              deliveryDisputeWindow={
                deliveryMode && !isInstantPayment && deliveryTerms.state === 'read' ? deliveryTerms.minDisputeWindowSeconds : 0
              }
              backstopFromOpening={deliveryTerms.state === 'read' ? deliveryTerms.minBackstopSeconds : undefined}
              onEdit={() => { setCurrentStep(0); setErrors({}); }}
            />
          } />
        );

      default:
        return null;
    }
  };

  const canProceed = () => {
    let result: any;
    switch (currentStep) {
      case 0:
        // One screen now: description, amount and (unless instant) a payout time.
        result =
          !!form.description &&
          !!escrowAmount &&
          (isInstantPayment || form.payoutTimestamp > 0) &&
          (isInstantPayment || noBuyerEmail ? true : !!form.buyerEmail);
        break;
      case 1:
        result = user && user.walletAddress; // Only allow final submission when user is authenticated
        break;
      default:
        result = false;
    }
    console.log('🔧 canProceed', {
      step: currentStep,
      result: !!result,
      isInstantPayment,
      noBuyerEmail,
      hasBuyerEmail: !!form.buyerEmail,
      hasDescription: !!form.description,
      hasAmount: !!form.amount,
      payoutTimestamp: form.payoutTimestamp,
      hasUser: !!user,
      hasWallet: !!user?.walletAddress,
      isLoading,
    });
    return result;
  };

  // Show success screen after contract creation
  if (showSuccessScreen && createdContractId) {
    return (
      <div className="w-full max-w-2xl mx-auto">
        <CreateProgressSteps current={2} />

        <SendRequestScreen
          paymentLink={generateContractPaymentLink()}
          amount={escrowAmount}
          tokenSymbol={selectedTokenSymbol}
          networkLabel={config ? getNetworkName(config.chainId) : undefined}
          description={form.description}
          payoutLabel={
            !isInstantPayment && form.payoutTimestamp ? formatDateTimeWithTZ(form.payoutTimestamp) : undefined
          }
          instant={isInstantPayment}
          copied={paymentLinkCopied}
          onCopy={handleCopyPaymentLink}
          onDone={() => router.push('/dashboard')}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Whole-journey indicator. Connect is done by the time the wizard
          renders, and both the form and its review are "Payment Terms" -
          "Complete & Send" is the share screen after the request exists. */}
      <CreateProgressSteps current={showSuccessScreen ? 2 : 1} />

      <Wizard
        hideProgress
        steps={steps}
        currentStep={currentStep}
        onStepChange={(step) => {
          // Only allow going to previous steps or current step
          if (step <= currentStep) {
            setCurrentStep(step);
            setErrors({});
          }
        }}
        children={
          <>
            {renderStepContent()}
            
            <div className="mt-8">
              {currentStep === steps.length - 1 ? (
                // Final step: Single action button
                <div className="space-y-4">
                  {/* Previous button */}
                  {currentStep > 0 && (
                    <div className="flex justify-start">
                      <Button
                        onClick={handlePrevious}
                        variant="outline"
                        disabled={isLoading}
                      >
                        {t('wizard.previous')}
                      </Button>
                    </div>
                  )}

                  {/* Single action button - behavior depends on payment type */}
                  <div className="flex flex-col items-center gap-3">
                    <Button
                      onClick={handleNext}
                      disabled={!canProceed() || isLoading}
                      className="w-full sm:w-auto px-8"
                    >
                      {isLoading ? t('wizard.creating') : t('wizard.submit')}
                    </Button>
                  </div>
                </div>
              ) : (
                // Other steps: Show standard navigation
                <WizardNavigation
                  currentStep={currentStep}
                  totalSteps={steps.length}
                  onNext={handleNext}
                  onPrevious={currentStep > 0 ? handlePrevious : undefined}
                  isNextDisabled={!canProceed()}
                  isNextLoading={isLoading}
                  nextLabel={t('common.continue')}
                />
              )}
            </div>
          </>
        }
      />
    </div>
  );
}