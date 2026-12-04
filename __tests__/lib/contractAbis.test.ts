/**
 * The app calls the escrow, its factory and the offer vault through the ABI files compiled from
 * the contracts (lib/abi), not through hand-written fragments.
 *
 * These tests hold the switch to that. LEGACY below is every fragment the app used to carry. A
 * call is identified on-chain by its selector, which is the function's name and input types, so
 * "the selector is the same" means "the transaction or read the app sends is byte-for-byte what
 * it sent before". Where a legacy fragment was WRONG about what the contract returns or emits,
 * the test states the contract's real shape, taken from the Solidity source.
 */
import { ethers } from 'ethers';
import {
  ESCROW_CONTRACT_ABI,
  ESCROW_FACTORY_ABI,
  OFFER_VAULT_ABI,
  OFFER_VAULT_FACTORY_ABI,
  getEscrowInterface,
  getEscrowFactoryInterface,
  getOfferVaultInterface,
  getContractErrorsInterface,
} from '@/lib/abi';
import * as web3 from '@/lib/web3';

const escrowInterface = getEscrowInterface();
const escrowFactoryInterface = getEscrowFactoryInterface();
const offerVaultInterface = getOfferVaultInterface();
const contractErrorsInterface = getContractErrorsInterface();

const LEGACY_ESCROW_FUNCTIONS = [
  'function FACTORY() view returns (address)',
  'function isExpired() view returns (bool)',
  'function canClaim() view returns (bool)',
  'function canDispute() view returns (bool)',
  'function isFunded() view returns (bool)',
  'function canDeposit() view returns (bool)',
  'function isDisputed() view returns (bool)',
  'function isClaimed() view returns (bool)',
  'function raiseDispute()',
  'function claimFunds()',
  'function submitResolutionVote(uint256 _buyerPercentage)',
  'function BUYER() view returns (address)',
  'function SELLER() view returns (address)',
  'function ARBITER() view returns (address)',
  'function recipient() view returns (address)',
  'function maturity() view returns (uint256)',
  'function payoutAmount() view returns (uint256)',
  'function hasActiveDispute() view returns (bool)',
  'function hasBeenSold() view returns (bool)',
  'function token() view returns (address)',
  'function resolutionVotes(address) view returns (uint8)',
  'function resolvedBuyerPercentage() view returns (uint8)',
  'function nominateArbiter(address candidate)',
  'function evictArbiter()',
  'function resignArbiter()',
  'function seatDefaultArbiter()',
  'function approveRecipientTransfer(address operator, address newRecipient)',
];

const LEGACY_VAULT_FUNCTIONS = [
  'function escrowContract() view returns (address)',
  'function seller() view returns (address)',
  'function lp() view returns (address)',
  'function token() view returns (address)',
  'function offerAmount() view returns (uint256)',
  'function netAmount() view returns (uint256)',
  'function fee() view returns (uint256)',
  'function holdback() view returns (uint256)',
  'function offerExpiry() view returns (uint256)',
  'function owed() view returns (uint256)',
  'function status() view returns (uint8)',
  'function isOpen() view returns (bool)',
  'function fund()',
  'function accept()',
  'function reject()',
  'function withdraw()',
  'function releaseHoldback()',
];

const LEGACY_VAULT_EVENTS = [
  'event OfferFunded(address indexed escrowContract, address indexed lp, address token, uint256 amount)',
  'event OfferAccepted(address indexed escrowContract, address indexed lp, address seller, uint256 netAmount, uint256 fee, uint256 holdback)',
  'event OfferRejected(address indexed escrowContract, address indexed lp)',
  'event FundsWithdrawn(address indexed escrowContract, address indexed lp, address token, uint256 amount)',
  'event HoldbackReleased(address indexed escrowContract, address funder, address beneficiary, uint256 toFunder, uint256 toBeneficiary)',
];

const LEGACY_ERRORS = [
  'error InvalidArbiterCandidate(address candidate)',
  'error NotDisputeParty(address caller)',
  'error NotFundedOrAlreadyProcessed()',
  'error NotAuthorizedToVote()',
  'error ContractMustBeDisputed()',
  'error ConsensusAlreadyReached()',
  'error InvalidPercentage()',
  'error OfferNotOpen()',
  'error OfferExpiredError()',
  'error OfferStale()',
  'error NotEscrowRecipient(address caller)',
  'error EscrowNotSellable()',
  'error OffersPaused()',
  'error NotApprovedOperator()',
  'error ApprovedTargetMismatch()',
  'error RecipientApprovalExpired()',
];

// The factory's address view, from the Solidity source. Since delivery mode it takes the delivery
// dispute window as its last argument: the window is part of the address.
const GET_CONTRACT_ADDRESS =
  'function getContractAddress(address tokenAddress, address buyer, address seller, uint256 amount, uint256 expiryTimestamp, address arbiter, bytes32 externalId, uint64 deliveryDisputeWindow) view returns (address)';

const outputTypes = (fn: ethers.FunctionFragment) => fn.outputs.map((o) => o.type);

function sameCalls(legacy: string[], real: ethers.Interface) {
  const old = new ethers.Interface(legacy);
  old.forEachFunction((fn) => {
    it(`${fn.format('sighash')} is sent and read exactly as before`, () => {
      const now = real.getFunction(fn.selector);
      expect(now).not.toBeNull();
      expect(now!.name).toBe(fn.name);
      expect(now!.selector).toBe(fn.selector);
      expect(outputTypes(now!)).toEqual(outputTypes(fn));
      expect(now!.stateMutability === 'view' || now!.stateMutability === 'pure').toBe(fn.constant);
    });
  });
}

describe('the ABI files are whole', () => {
  it.each([
    ['EscrowContract', ESCROW_CONTRACT_ABI],
    ['EscrowContractFactory', ESCROW_FACTORY_ABI],
    ['OfferVault', OFFER_VAULT_ABI],
    ['OfferVaultFactory', OFFER_VAULT_FACTORY_ABI],
  ])('%s parses, and every entry is a function, event, error or constructor', (_name, abi) => {
    expect(Array.isArray(abi)).toBe(true);
    expect(abi.length).toBeGreaterThan(10);
    for (const entry of abi as Array<{ type: string }>) {
      expect(['function', 'event', 'error', 'constructor', 'receive', 'fallback']).toContain(entry.type);
    }
    expect(() => new ethers.Interface(abi as ethers.InterfaceAbi)).not.toThrow();
  });

  it('web3 still exports the escrow and vault ABIs under the names callers import', () => {
    expect(web3.ESCROW_CONTRACT_ABI).toBe(ESCROW_CONTRACT_ABI);
    expect(web3.OFFER_VAULT_ABI).toBe(OFFER_VAULT_ABI);
  });
});

describe('every escrow call the app makes', () => sameCalls(LEGACY_ESCROW_FUNCTIONS, escrowInterface));

describe('every offer vault call the app makes', () => sameCalls(LEGACY_VAULT_FUNCTIONS, offerVaultInterface));

describe('delivery mode', () => {
  it('the escrow has the seller\'s mark-delivered call and the reads that go with it', () => {
    expect(escrowInterface.getFunction('markDelivered')!.inputs).toHaveLength(0);
    expect(outputTypes(escrowInterface.getFunction('payoutTime')!)).toEqual(['uint256']);
    expect(outputTypes(escrowInterface.getFunction('deliveredAt')!)).toEqual(['uint64']);
    expect(outputTypes(escrowInterface.getFunction('deliveryDisputeWindow')!)).toEqual(['uint64']);
  });

  it('DeliveryMarked has the topic the contract emits', () => {
    expect(escrowInterface.getEvent('DeliveryMarked')!.topicHash).toBe(ethers.id('DeliveryMarked(address,uint256,uint256)'));
  });
});

describe('the factory address read', () => {
  it('sends the call the contract defines, with the delivery window last', () => {
    const terms = [
      '0x00000000000000000000000000000000000000D3',
      '0x00000000000000000000000000000000000000B1',
      '0x00000000000000000000000000000000000000C2',
      BigInt(1_250_000_000),
      BigInt(1_900_000_000),
      '0x00000000000000000000000000000000000000A4',
      ethers.id('contract-id'),
      BigInt(259_200),
    ];
    const old = new ethers.Interface([GET_CONTRACT_ADDRESS]);
    expect(escrowFactoryInterface.encodeFunctionData('getContractAddress', terms)).toBe(
      old.encodeFunctionData('getContractAddress', terms)
    );
    expect(outputTypes(escrowFactoryInterface.getFunction('getContractAddress')!)).toEqual(['address']);
  });
});

describe('getContractInfo, which the legacy fragment had wrong', () => {
  it('returns the twelve values the contract returns, in the contract\'s order', () => {
    const fn = escrowInterface.getFunction('getContractInfo')!;
    expect(fn.outputs.map((o) => `${o.type} ${o.name}`)).toEqual([
      'address _buyer',
      'address _seller',
      'uint256 _amount',
      'uint256 _expiryTimestamp',
      'uint8 _currentState',
      'uint256 _currentTimestamp',
      'uint256 _creatorFee',
      'uint256 _createdAt',
      'address _tokenAddress',
      'uint64 _deliveryDisputeWindow',
      'uint64 _deliveredAt',
      'uint256 _payoutTime',
    ]);
  });
});

describe('escrow events, two of which the legacy fragments had wrong', () => {
  it.each([
    'FundsDeposited(address,uint256,uint256)',
    'DisputeRaised(uint256)',
    'DisputeResolved(uint256,uint256,uint256)',
    'FundsClaimed(address,uint256,uint256)',
  ])('%s has the topic the contract emits', (signature) => {
    const event = escrowInterface.getEvent(signature.slice(0, signature.indexOf('(')));
    expect(event).not.toBeNull();
    expect(event!.topicHash).toBe(ethers.id(signature));
  });
});

describe('offer vault events', () => {
  const old = new ethers.Interface(LEGACY_VAULT_EVENTS);
  old.forEachEvent((event) => {
    it(`${event.name} keeps its topic, and its fields in the same order`, () => {
      const now = offerVaultInterface.getEvent(event.name);
      expect(now).not.toBeNull();
      expect(now!.topicHash).toBe(event.topicHash);
      expect(now!.inputs.map((i) => `${i.type} ${i.name}`)).toEqual(event.inputs.map((i) => `${i.type} ${i.name}`));
    });
  });

  // The legacy fragments left `indexed` off these three fields. An indexed field is carried in
  // the log's topics, not its data, so a log decoded with the legacy fragment would have failed.
  it.each([
    ['OfferAccepted', ['escrowContract', 'lp', 'seller']],
    ['HoldbackReleased', ['escrowContract', 'funder', 'beneficiary']],
  ])('%s indexes the fields the contract indexes', (name, indexed) => {
    const event = offerVaultInterface.getEvent(name)!;
    expect(event.inputs.filter((i) => i.indexed).map((i) => i.name)).toEqual(indexed);
  });
});

describe('refusals', () => {
  const old = new ethers.Interface(LEGACY_ERRORS);
  old.forEachError((error) => {
    it(`${error.format('sighash')} is still recognised, with the same arguments`, () => {
      const args = error.inputs.map(() => ethers.getAddress('0x00000000000000000000000000000000000000b1'));
      const parsed = contractErrorsInterface.parseError(old.encodeErrorResult(error, args));
      expect(parsed).not.toBeNull();
      expect(parsed!.name).toBe(error.name);
      expect(Array.from(parsed!.args)).toEqual(args);
    });
  });

  it.each(['OnlyOriginalSeller', 'DeliveryModeOff', 'CannotMarkDeliveredDuringDispute', 'CannotMarkDeliveredAfterPayoutTime'])(
    'recognises the delivery-mode refusal %s',
    (name) => {
      expect(contractErrorsInterface.parseError(escrowInterface.encodeErrorResult(name, []))!.name).toBe(name);
    }
  );

  it('recognises a refusal the legacy list did not carry', () => {
    const data = escrowInterface.encodeErrorResult('CannotDisputeAfterExpiry', []);
    expect(contractErrorsInterface.parseError(data)!.name).toBe('CannotDisputeAfterExpiry');
  });

  it('recognises the factory\'s refusal of an unsellable escrow, which names the escrow', () => {
    const escrow = ethers.getAddress('0x00000000000000000000000000000000000000e5');
    const factory = new ethers.Interface(OFFER_VAULT_FACTORY_ABI as ethers.InterfaceAbi);
    const fragment = factory.getError('EscrowNotSellable(address)')!;
    const parsed = contractErrorsInterface.parseError(factory.encodeErrorResult(fragment, [escrow]));
    expect(parsed!.name).toBe('EscrowNotSellable');
    expect(Array.from(parsed!.args)).toEqual([escrow]);
  });
});
