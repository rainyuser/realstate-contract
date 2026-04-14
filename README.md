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

## Contract address

Deployed and verified on Sepolia testnet:
- Address: `0x6ba2c572dC2FC96DeA80827c4e893c26ea4b4CB0`
- Etherscan: https://sepolia.etherscan.io/address/0x6ba2c572dC2FC96DeA80827c4e893c26ea4b4CB0#code
