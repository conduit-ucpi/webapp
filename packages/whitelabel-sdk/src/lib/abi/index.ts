/**
 * The contracts' ABIs, as compiled.
 *
 * The four JSON files beside this one are COPIES of the files at the root of the contracts
 * repository (conduit-ucpi/contracts), which its build regenerates from the compiled contracts
 * and refuses to release if they have drifted. Nothing in the app describes these contracts by
 * hand: a hand-written fragment can be wrong about what a function returns and still decode
 * without an error, which is how getContractInfo() came to report the wrong state.
 *
 * To update: copy the four `*.abi.json` files from the contracts repository over these, in the
 * same change as the code that uses whatever changed. Never edit them here.
 *
 * ERC-20 calls are not here. Those are the token standard's functions, not ours, and stay as
 * the short ERC20_ABI in lib/web3.
 */
import { ethers } from 'ethers';
import escrowContractAbi from './EscrowContract.abi.json';
import escrowFactoryAbi from './EscrowContractFactory.abi.json';
import offerVaultAbi from './OfferVault.abi.json';
import offerVaultFactoryAbi from './OfferVaultFactory.abi.json';

export const ESCROW_CONTRACT_ABI = escrowContractAbi as ethers.JsonFragment[];
export const ESCROW_FACTORY_ABI = escrowFactoryAbi as ethers.JsonFragment[];
export const OFFER_VAULT_ABI = offerVaultAbi as ethers.JsonFragment[];
export const OFFER_VAULT_FACTORY_ABI = offerVaultFactoryAbi as ethers.JsonFragment[];

// Built on first use, not when this module loads: a module that only wants the ABI arrays
// should not need a working ethers to be imported.
const once = <T>(make: () => T) => {
  let made: T | undefined;
  return () => (made ??= make());
};

export const getEscrowInterface = once(() => new ethers.Interface(ESCROW_CONTRACT_ABI));
export const getEscrowFactoryInterface = once(() => new ethers.Interface(ESCROW_FACTORY_ABI));
export const getOfferVaultInterface = once(() => new ethers.Interface(OFFER_VAULT_ABI));

/**
 * Every refusal (custom error) any of the four contracts can give, for turning revert data into
 * the contract's own reason. A refusal raised inside one contract surfaces through a call to
 * another (the escrow's through the vault's `accept`), so they are read from one place.
 *
 * Two contracts may declare an error with the same name and arguments; it is the same refusal
 * on the wire and is kept once. The same name with different arguments (EscrowNotSellable) is
 * two refusals, and both are kept.
 */
export const getContractErrorsInterface = once(() => {
  const seen = new Set<string>();
  const errors: ethers.JsonFragment[] = [];
  for (const abi of [ESCROW_CONTRACT_ABI, ESCROW_FACTORY_ABI, OFFER_VAULT_ABI, OFFER_VAULT_FACTORY_ABI]) {
    for (const entry of abi) {
      if (entry.type !== 'error') continue;
      const signature = ethers.ErrorFragment.from(entry).format('sighash');
      if (seen.has(signature)) continue;
      seen.add(signature);
      errors.push(entry);
    }
  }
  return new ethers.Interface(errors);
});
