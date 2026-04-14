# RealEstate Smart Contract

A Solidity smart contract for real estate tokenization, allowing property owners to fractionalize properties and distribute profits to token holders.

## What it does

- **Tokenization** — Each property is divided into 1,000 tokens that investors can buy
- **Profit distribution** — The owner can distribute ETH profits proportionally to token holders
- **Claim system** — Investors claim their earnings at any time
- **Security** — Protected against reentrancy attacks using the Checks-Effects-Interactions pattern

## Tech stack

- Solidity ^0.8.0
- Hardhat
- Ethers.js
- Mocha / Chai

## Run tests

```bash
npm install
npx hardhat test
```

## Test results

RealEstate
createProperty
✔ should create a property with ID 1
✔ should increment nextPropertyId after creation
✔ should reject if caller is not owner
buyTokens
✔ should assign tokens to buyer
✔ should reduce available tokens
✔ should reject if not enough tokens available
✔ should reject if property does not exist
distributeProfit
✔ should increase profitPerToken
✔ should reject if no tokens have been sold
✔ should reject if caller is not owner
claim
✔ should send ETH to investor after claim
✔ should reject second claim if no new profits
✔ should reject if investor has no tokens
reentrancy attack
✔ should not allow reentrancy on claim
14 passing

## Contract address

Deployed and verified on Sepolia testnet:

- Address: `0x6ba2c572dC2FC96DeA80827c4e893c26ea4b4CB0`
- Etherscan: https://sepolia.etherscan.io/address/0x6ba2c572dC2FC96DeA80827c4e893c26ea4b4CB0#code
