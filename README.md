# Neptra (NEP) — Token Contracts on Base

Smart contracts for **NEP**, the governance token of Neptra, a pure spot-trading
exchange owned by the people who use it. Built for the **Base** ecosystem
(Base Sepolia testnet + Base mainnet).

## Token spec (from neptra.vercel.app)

| Property | Value |
|---|---|
| Name | Neptra |
| Symbol | NEP |
| Decimals | 18 |
| Total supply | 100,000,000 NEP (fixed) |
| Inflation | None — no new NEP can ever be minted after launch |
| Team allocation | 18% (18,000,000 NEP), vested linearly over 4 years |
| Proposal threshold | 100,000 NEP |
| Quorum | 4% of circulating supply |

## Design

**`contracts/NEP.sol`** — ERC-20 token with:
- `ERC20Votes`: delegation + snapshots; voting power = balance at proposal snapshot
- `ERC20Burnable`: holders may burn their own NEP
- `Pausable`: emergency pause on all transfers (owner-only)
- Owner-mintable, hard-capped at 100,000,000 NEP; minting can be permanently
  disabled via `finishMinting()`

One token = one vote. No staking, no lockups for holders — NEP stays in the
wallet and remains tradeable on Neptra's spot market.

**`contracts/TeamVesting.sol`** — Linear vesting for the 18% team allocation
over 4 years. The beneficiary claims vested (unclaimed) tokens at any time;
unvested tokens stay locked. The owner may revoke unvested tokens back to the
treasury.

## Contracts

- `contracts/NEP.sol`
- `contracts/TeamVesting.sol`

## Setup

```bash
npm install
cp .env.example .env
# edit .env with your deployer private key and (optional) Basescan API key
```

## Compile

```bash
npm run compile
```

## Test

```bash
npm test
```

## Deploy

Deploy NEP + TeamVesting to Base Sepolia:

```bash
PRIVATE_KEY=0x_... BASE_SEPOLIA_RPC=https://sepolia.base.org npx hardhat run scripts/deploy.js --network base-sepolia
```

Deploy to Base mainnet:

```bash
PRIVATE_KEY=0x_... npx hardhat run scripts/deploy.js --network base
```

To verify on Basescan, set `VERIFY=true` and `BASESCAN_API_KEY`:

```bash
VERIFY=true npx hardhat run scripts/deploy.js --network base-sepolia
```

## Network config

`hardhat.config.js` defines:
- `base-sepolia` (chainId 84532)
- `base` / mainnet (chainId 8453)
- `hardhat` / `localhost` (chainId 31337) for local testing

## Project layout

```
contracts/
  NEP.sol              # Governance token
  TeamVesting.sol      # 18% team allocation, vested over 4 years
scripts/
  deploy.js            # Deploys NEP + TeamVesting, finishes minting
test/
  NEP.test.js
  TeamVesting.test.js
hardhat.config.js
.env.example
package.json
```

## Notes

- The deployer receives the full 100,000,000 NEP at deployment, then the
  18% team allocation is transferred to `TeamVesting`. Before mainnet, update
  the vesting beneficiary from the deployer to a team multisig in
  `scripts/deploy.js`.
- Call `finishMinting()` after distribution so no more NEP can ever be minted.
- This is the token layer only; governance (proposals, voting, timelock
  execution) and the spot exchange are separate components referenced at
  neptra.vercel.app.
