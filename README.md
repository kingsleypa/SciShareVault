# SciShareVault

A blockchain-powered decentralized repository for open-access scientific data, incentivizing researchers to share datasets and contribute to peer reviews through tokenized rewards, built on the Stacks blockchain using Clarity.

---

## Overview

SciShareVault tackles the challenges of restricted access to scientific data, limited incentives for data sharing, and lack of transparency in research contributions. By leveraging Web3, it creates a decentralized platform where researchers can upload, share, and monetize datasets, participate in peer reviews, and earn tokens for their contributions. The system ensures data integrity, transparency, and fair reward distribution using smart contracts.

The platform consists of four main smart contracts:

1. **DataVault Contract** – Manages the storage and access of scientific datasets as NFTs.
2. **RewardToken Contract** – Issues and distributes tokenized incentives (SSV tokens) to contributors.
3. **PeerReview Contract** – Facilitates decentralized peer review with tokenized rewards for reviewers.
4. **GovernanceDAO Contract** – Enables community governance for platform rules and reward distribution.

---

## Features

- **Decentralized Data Storage**: Datasets are represented as NFTs, ensuring immutable ownership and access control.
- **Tokenized Incentives**: Researchers earn SSV tokens for uploading datasets, contributing reviews, or curating data.
- **Transparent Peer Review**: Peer reviews are conducted on-chain, with reviewer anonymity and rewards managed by smart contracts.
- **Community Governance**: A DAO allows token holders to vote on platform policies, such as reward rates or data quality standards.
- **Access Control**: Researchers can set access rules (e.g., public, paid, or restricted) for their datasets.
- **Immutable Provenance**: Blockchain ensures transparent tracking of dataset origins and contributions.
- **Data Monetization**: Researchers can license datasets for tokens, with automatic royalty distribution.

---

## Smart Contracts

### DataVault Contract
- **Purpose**: Manages the lifecycle of scientific datasets as NFTs.
- **Functions**:
  - Mint NFTs representing datasets, with metadata (e.g., title, description, IPFS hash).
  - Set access rules (public, paid, or restricted) via smart contract logic.
  - Transfer or license dataset NFTs, with royalties to original contributors.
  - Track dataset usage and citations on-chain.
- **Key Features**:
  - Integrates with IPFS for decentralized storage of dataset files.
  - Enforces access control based on token ownership or payment.
  - Records dataset provenance immutably.

### RewardToken Contract
- **Purpose**: Issues and manages SSV tokens for incentivizing contributions.
- **Functions**:
  - Mint SSV tokens for dataset uploads, reviews, or curation tasks.
  - Distribute tokens based on predefined reward schedules.
  - Allow staking of tokens for governance participation.
  - Burn tokens to control supply if needed.
- **Key Features**:
  - Fixed total supply with governance-controlled minting.
  - Transparent reward distribution logged on-chain.
  - Staking mechanism for earning additional rewards.

### PeerReview Contract
- **Purpose**: Facilitates decentralized peer review with tokenized incentives.
- **Functions**:
  - Submit datasets for review, assigning random reviewers from a pool of qualified token holders.
  - Record anonymized review results on-chain.
  - Distribute SSV tokens to reviewers upon completion of high-quality reviews.
  - Allow appeals for disputed reviews, moderated by the DAO.
- **Key Features**:
  - Anonymity preserved using zero-knowledge proofs (if supported) or pseudo-anonymity.
  - Quality scoring for reviews to prevent spam or low-effort submissions.
  - Transparent review history for each dataset.

### GovernanceDAO Contract
- **Purpose**: Enables community governance for platform rules and reward policies.
- **Functions**:
  - Allow SSV token holders to propose and vote on platform changes (e.g., reward rates, review criteria).
  - Execute approved proposals via smart contracts (e.g., updating reward schedules).
  - Manage a treasury for funding platform operations and rewards.
- **Key Features**:
  - Quadratic voting to ensure fair representation.
  - Transparent proposal and voting records on-chain.
  - Treasury management for sustainable reward distribution.

---

## Installation

1. Install [Clarinet CLI](https://docs.hiro.so/clarinet/getting-started) for Stacks development.
2. Clone this repository:
   ```bash
   git clone https://github.com/yourusername/scisharevault.git
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run tests:
   ```bash
   clarinet test
   ```
5. Deploy contracts to the Stacks testnet:
   ```bash
   clarinet deploy
   ```

---

## Usage

Each smart contract is designed to work independently but integrates seamlessly to form the SciShareVault ecosystem:
- **DataVault Contract**: Upload datasets, mint NFTs, and set access rules. Researchers can license datasets to others for SSV tokens.
- **RewardToken Contract**: Automatically rewards contributors for uploads, reviews, or curation. Users can stake tokens for governance rights.
- **PeerReview Contract**: Submit datasets for review and earn SSV tokens for high-quality reviews.
- **GovernanceDAO Contract**: Propose and vote on platform policies, with approved changes executed automatically.

Refer to individual contract documentation for detailed function calls, parameters, and usage examples.

---

## License

MIT License