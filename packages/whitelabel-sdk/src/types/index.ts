import { TokenConfig, TokenDetails as TokenDetailsExtended } from './tokens';

/**
 * Token details fetched from blockchain
 */
export interface TokenDetails {
  address: string;
  symbol: string;
  decimals: number;
  name: string;
}

export interface Config {
  chainId: number;
  rpcUrl: string;
  // New centralized token configuration
  supportedTokens?: TokenDetailsExtended[];
  defaultToken?: TokenDetailsExtended;
  // Legacy fields for backward compatibility
  usdcContractAddress?: string;
  usdtContractAddress?: string;
  usdcDetails?: TokenDetails | null;
  usdtDetails?: TokenDetails | null;
  primaryToken?: TokenDetails | null;
  tokenSymbol?: string; // Token symbol (e.g., "USDC", "USDT", "DAI")
  defaultTokenSymbol?: string; // Default token symbol to use
  // Contract addresses
  contractAddress?: string;
  contractFactoryAddress?: string;
  /**
   * The arbiter every escrow is created with when none is named.
   *
   * Needed in the browser because the arbiter is one of the terms an escrow's address is
   * derived from — computing that address with a different value yields somewhere the factory
   * will never deploy to.
   */
  defaultArbiterAddress?: string;
  // Service URLs
  // Third-party services
  moonPayApiKey: string;
  coinbaseProjectId?: string;
  coinbaseNetwork?: string; // Coinbase's network slug (e.g. "base") - see COINBASE_NETWORK
  walletConnectProjectId?: string;
  privyAppId?: string;
  showLegacyAuth?: boolean; // SHOW_LEGACY_AUTH: offer the pre-Privy sign-in alongside Privy
  // Gas configuration
  minGasWei: string;
  maxGasPriceGwei: string;
  maxGasCostGwei: string;
  usdcGrantFoundryGas: string;
  resolutionVoteFoundryGas: string;
  raiseDisputeFoundryGas: string;
  claimFundsFoundryGas: string;
  gasPriceBuffer: string;
  // UI configuration
  basePath: string;
  explorerBaseUrl: string;
  serviceLink: string;
  termsVersion?: string | null; // Terms of Service version (commit SHA prefix) a SIWE sign-in names
  siteName?: string; // Site branding name (e.g., "Instant Escrow", "USDCBAY")
  // Release flags
  projectsLive?: boolean; // Projects (fan-out) feature; false/absent = hidden
  emailVerificationLive?: boolean; // Email <-> wallet verification; false/absent = hidden
  problemRecordingsLive?: boolean; // "Report a problem" screen recordings; false/absent = hidden
  // Optional wallet services configuration
  walletServicesShowWidget?: string;
  walletServicesButtonPosition?: string;
  walletServicesEnableKeyExport?: string;
  walletServicesHideTopup?: string;
  // Build information
  gitTag?: string;
  gitSha?: string;
  buildVersion?: string;
}

export interface ConfigContextType {
  config: Config | null;
  isLoading: boolean;
}

export interface User {
  userId: string;
  email: string;
  walletAddress: string;
  userType?: string;
}

export interface Contract {
  id?: string; // Database ID from contract service
  contractAddress: string;
  buyerAddress: string;
  sellerAddress: string;
  /** Third Voter named on the record at creation; absent means the platform default. A seat taken later by nomination is on-chain only. */
  arbiterAddress?: string;
  amount: number;
  expiryTimestamp: number;
  /**
   * Delivery mode: the seconds the buyer has to dispute after the seller marks the payment as
   * delivered. 0 when the payment is not in delivery mode, and it is then paid on its payout
   * date. Above zero, `expiryTimestamp` is the backstop: the day the seller is paid if
   * delivery is never marked.
   */
  deliveryDisputeWindow: number;
  /** Unix seconds when the seller marked the payment as delivered, as the escrow reports it. */
  deliveredAt?: number | null;
  /** Unix seconds when the delivery dispute window closes and the seller can be paid. */
  deliveryPayoutTime?: number | null;
  /** The token the contract holds, when the record says: its address on chain, and its symbol. */
  tokenAddress?: string;
  currencySymbol?: string;
  description: string;
  status: 'PENDING_ACCEPTANCE' | 'ACTIVE' | 'EXPIRED' | 'DISPUTED' | 'RESOLVED' | 'CLAIMED' | 'ERROR' | 'UNKNOWN' | 'AWAITING_FUNDING' | 'PENDING' | 'CREATED' | 'SANCTIONS_REFUSED' | 'REFUNDED';
  createdAt: number;
  funded?: boolean;
  fundedAt?: string;
  disputedAt?: string;
  resolvedAt?: string;
  claimedAt?: string;
  // Optional email fields from contract service
  buyerEmail?: string;
  sellerEmail?: string;
  // Optional notes field from contract service (used for dispute resolution)
  notes?: string;
  // Admin notes array from contract service
  adminNotes?: Array<{
    note: string;
    createdBy: string;
    timestamp: number;
  }>;
  // Disputes array for audit trail
  disputes?: Array<{
    reason: string;
    refundPercent: number | null;
    userEmail: string;
    timestamp: number;
  }>;
  // Product name from contract service
  productName?: string;
  // Blockchain query status and error information
  blockchainQueryError?: string;
  hasDiscrepancy?: boolean;
  discrepancyDetails?: string[];
  // Backend-provided computed status (replaces client-side status computation)
  backendStatus?: string;
  // Raw blockchain status for reference
  blockchainStatus?: string;
  // Backend-provided CTA fields for consistent UI behavior
  ctaType?: string;
  ctaLabel?: string;
  ctaVariant?: string;
  /** Where to pay it when /contract-pay cannot (an unpaid ap2service request). See utils/payHref. */
  payLink?: string | null;
}

export interface PendingContract {
  id: string;
  sellerEmail: string;
  buyerEmail?: string;
  amount: number;
  currency: string;
  /** The token's symbol, e.g. USDC. Absent on old records, which were all USDC. */
  currencySymbol?: string;
  sellerAddress: string;
  expiryTimestamp: number;
  /**
   * Delivery mode: the seconds the buyer has to dispute after the seller marks the payment as
   * delivered. 0 when the payment is not in delivery mode, and it is then paid on its payout
   * date. Above zero, `expiryTimestamp` is the backstop: the day the seller is paid if
   * delivery is never marked.
   */
  deliveryDisputeWindow: number;
  /** Unix seconds when the seller marked the payment as delivered, as the escrow reports it. */
  deliveredAt?: number | null;
  /** Unix seconds when the delivery dispute window closes and the seller can be paid. */
  deliveryPayoutTime?: number | null;
  chainId?: string;
  chainAddress?: string;
  /**
   * The wallet recorded as the escrow's buyer, set when the contract was claimed.
   *
   * Not the wallet that pays — the escrow never checks who sent the tokens, so a QR can be
   * scanned and paid from anywhere. This is the one hashed into the address, and the one that
   * may dispute and receives any refund.
   */
  buyerAddress?: string;
  /**
   * The factory `chainAddress` was derived from, and the token it was derived with.
   *
   * Both are terms the address is computed from, so they are fixed once an address is issued.
   * Anything deploying the escrow later must use these rather than whatever is currently
   * configured — every contracts release deploys a new factory, and an address is only
   * reachable from its own.
   */
  factoryAddress?: string;
  tokenAddress?: string;
  // Optional custom arbiter address chosen by the seller.
  // When present, this contract uses a non-default dispute resolver.
  arbiterAddress?: string;
  /** The email the Third Voter was given as, when it was; arbiterAddress is the wallet it resolved to. */
  arbiterEmail?: string | null;
  /** White-label partner the contract was created under; absent for our own brand. */
  brandId?: string | null;
  description: string;
  createdAt: number;
  createdBy: string;
  state: 'OK' | 'IN-PROCESS';
  // Backend-provided status for pending contracts
  status?: 'PENDING_ACCEPTANCE' | 'ACTIVE' | 'EXPIRED' | 'DISPUTED' | 'RESOLVED' | 'CLAIMED' | 'ERROR' | 'UNKNOWN' | 'AWAITING_FUNDING' | 'PENDING' | 'CREATED' | 'SANCTIONS_REFUSED' | 'REFUNDED';
  // Admin notes array from contract service
  adminNotes?: Array<{
    id: string;
    content: string;
    addedBy: string;
    addedAt: number;
  }>;
  // Backend-provided CTA fields for consistent UI behavior
  ctaType?: string;
  ctaLabel?: string;
  ctaVariant?: string;
  /** Where to pay it when /contract-pay cannot (an unpaid ap2service request). See utils/payHref. */
  payLink?: string | null;
}

export interface CreateContractRequest {
  contractserviceId: string;
  tokenAddress: string;
  buyer: string;
  seller: string;
  amount: string;
  expiryTimestamp: number;
  description: string;
  serviceLink?: string;
}

export interface CreatePendingContractRequest {
  buyerEmail: string;
  amount: number;
  description: string;
  expiryTimestamp: number;
  serviceLink?: string;
}

export interface RaiseDisputeRequest {
  databaseId?: string; // Database ID from contract service
  contractAddress: string;
  userWalletAddress: string;
  signedTransaction: string;
  reason?: string;
  refundPercent?: number;
}

export interface ResolveDisputeRequest {
  buyerPercentage: number;
  sellerPercentage: number;
  resolutionNote: string;
  chainAddress?: string;
  buyerEmail?: string;
  sellerEmail?: string;
  amount?: string;
  currency?: string;
  contractDescription?: string;
  payoutDateTime?: string;
  buyerActualAmount?: string;
  sellerActualAmount?: string;
  serviceLink?: string;
}

export interface SubmitDisputeEntryRequest {
  timestamp: number;
  reason: string;
  /** Null records a note without a vote, such as the Third Voter resigning. Never 0 for "none". */
  refundPercent: number | null;
}

export interface TransferUSDCRequest {
  recipientAddress: string;
  amount: string; // in USDC (not microUSDC)
  userWalletAddress: string;
  signedTransaction: string;
}

export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (idToken: string, walletAddress: string) => Promise<void>;
  logout: () => Promise<void>;
  connect: () => Promise<void>; // Unified connect method that handles wallet connection + login
  authenticatedFetch: (url: string, options?: RequestInit) => Promise<Response>;
}

export interface ConfigContextType {
  config: Config | null;
  isLoading: boolean;
}

export interface FarcasterAuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (farcasterToken: string, walletAddress: string) => Promise<void>;
  logout: () => Promise<void>;
}