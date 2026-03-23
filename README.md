# 💠 CryptoSense — India's Institutional-Grade Crypto Tax Engine

> **Analyze. Reconcile. Comply.**  
> CryptoSense is a high-fidelity, on-chain analytics platform engineered for the Indian regulatory landscape. It automates **Section 115BBH (30% Flat Tax)** and **Section 194S (1% TDS)** calculations with institutional-grade precision and a state-of-the-art visual experience.

---

## 🏗️ The Modern Stack

### 🎨 Frontend (The Sovereign Interface)
- **Framework**: React 18 (Vite-powered)
- **State Engine**: Zustand (Atomic & Persistent Store)
- **Fluid UI**: Framer Motion (Institutional Micro-animations)
- **Design Core**: Pure Vanilla CSS (Glassmorphic, Modern Design System)

### ⚙️ Backend (The Compliance Engine)
- **Runtime**: Node.js & Express (ESM)
- **Persistence**: MongoDB & Mongoose (PRO User Status & History)
- **On-chain Core**: Etherscan V2 API (Deep Transaction Auditing)
- **Price Engine**: Coinlayer & CryptoCompare (Institutional Market Rates)
- **Report Forge**: PDFKit (Premium Audit Report Generation)
- **Payments**: Razorpay (Secure Compliance/PRO Gateway)

---

## 💎 Key Production Features

### 1. Unified Institutional Audit
Automatically identifies and cross-references **Normal ETH** and **ERC-20 Token** transfers. Our reconciliation engine builds a unified ledger from the Ethereum mainnet, providing a 360-degree view of your VDA (Virtual Digital Asset) history.

### 2. Legal Compliance Engine (Institutional Fidelity)
- **Section 115BBH**: Applies the flat 30% tax on all VDA gains with zero loss set-off.
- **Enterprise-Grade FIFO**: Implements **Holding Stacks** tracking across all acquisition events. The engine dequeues the oldest known entry for every sale to identify the *exact* original cost-basis.
- **Gas Fee Reconciliation**: 
    - **Acquisitions**: Total gas used (converted to INR at time-of-TX) is **added** to the asset's acquisition cost.
    - **Realizations**: Gas fees are **deducted** from realized sale proceeds.
- **Transaction Hash Grouping**: Individual transfers are grouped by hash to accurately identify **Swaps** and composite reconciliation events (Vouchers).
- **Audit-Ready Conservatism**: Sells with no matching buy history (transfers in/airdrops) are correctly defaulted to a ₹0 cost-basis for 100% compliant gain realization.
- **Section 194S**: Automatically tracks 1% TDS liabilities on sell transactions exceeding ₹10,000.
- **Cost Basis Precision**: Uses granular chronological tracking for accurate gain calculation.

### 3. Institutional FIFO PDF Export
A professional-grade, CA-ready audit report produced in real-time. 
- **FIFO Gain Column**: Detailed per-transaction profit reconciliation for every sale.
- **Emerald/Liability Color Coding**: Visual emphasis on realized gains and tax liabilities.
- **Audit Fingerprinting**: Every report is anchored to a unique Audit ID for verification.

### 4. PRO Persistent Tiers
Integrated with **Razorpay** to provide a persistent "Professional" tier. Once upgraded, user status is cryptographically mapped to the wallet address in MongoDB, unlocking unrestricted exports and historical deep-scans.

---

## 🔄 Data Architecture

```mermaid
graph TD
    A[User Wallet Address] -->|Submit| B(React Frontend)
    B -->|API Request| C[Express Backend]
    
    subgraph "External Providers"
    D[Etherscan V2 API]
    E[Coinlayer Institutional]
    F[MongoDB persistence]
    end
    
    C -->|Fetch All History| D
    C -->|Fetch Real-time Rates| E
    C -->|Verify PRO Tier| F
    
    C -->|Process Rules| G{Tax Engine}
    G -->|Apply 115BBH| H[Tax Computation]
    G -->|Apply 194S| I[TDS Reconciliation]
    
    H & I -->|Final Audit JSON| B
    B -->|User Selection| J{Tier Check}
    
    J -->|Free| K[Limited View + Blurs]
    J -->|PRO| L[Premium Dashboard + PDF Export]
```

---

## 🚀 Step-by-Step Setup

### 1. Prerequisites
- **Node.js** (v18.0+)
- **MongoDB** (Local or Atlas instance)
- **Terminal Access** (PowerShell or Bash)

### 2. Environment Configuration
Create a `.env` file in the `/backend` directory with the following variables:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/cryptosense
ETHERSCAN_API_KEY=your_etherscan_key_v2
COINLAYER_API_KEY=your_coinlayer_key
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=your_secret_...
```

### 3. Execution (Backend)
```bash
cd backend
npm install
node server.js
```

### 4. Execution (Frontend)
```bash
cd frontend
npm install
npm run dev
```

---

## ⚔️ Feature Matrix

| Capability | Basic (Free) | PRO (Premium) |
| :--- | :---: | :---: |
| Real-time Portfolio Scan | ✅ | ✅ |
| Section 115BBH Computation | 🔒 Blurred | **Full Visibility** |
| Section 194S TDS Mapping | 🔒 Blurred | **Full Visibility** |
| Premium PDF Audit Export | ❌ | **One-Click Export** |
| Historical Transaction Depth | 3 Entries | **Full Ledger** |
| Persistence | Session Only | **Database Saved** |

---

## 📂 Project Structure

```text
cryptosense/
├── backend/
│   ├── models/         # MongoDB User & Payment Schemas
│   ├── routes/         # API Layer (Tax, Portfolio, Payments)
│   ├── services/       # Core Logic (PDF, Etherscan V2, Price)
│   └── server.js       # Entry Point
├── frontend/
│   ├── src/
│   │   ├── pages/      # Home, Dashboard, Paywall, Report
│   │   ├── store/      # Zustand Global State persistence
│   │   └── components/ # Reusable UI Elements
└── README.md           # This Document
```

---

### 🛡️ Security & Institutional Stability
- **Universal Rate Limiting**: Implements a mandatory **400ms sequential delimiter** for all Etherscan/On-chain requests, ensuring 100% uptime within public/pro API rate limits (3/sec).
- **Multi-Provider Pricing Fallback**: Valuation data is dual-verified across **Coinlayer** and **CryptoCompare**. If a primary institutional source is unavailable, the engine automatically pivots to a secondary LOB (Limit Order Book) provider to ensure your portfolio value is never "missing."
- **Stateless Analysis**: Wallet data is fetched in real-time; we never store your private keys.
- **Audit IDs**: Every generated PDF contains a verifiable Audit ID linked to the unique FIFO acquisition stack of that session.

---

*Disclaimer: CryptoSense is a compliance helper tool. High-value crypto audits should always be reviewed by a certified Chartered Accountant.*
