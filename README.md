# 💠 CryptoSense — India's Institutional-Grade Crypto Tax Engine

> **Analyze. Reconcile. Comply.**  
> CryptoSense is a high-fidelity, on-chain analytics platform engineered for the Indian regulatory landscape. It automates **Section 115BBH (30% Flat Tax)** and **Section 194S (1% TDS)** calculations with institutional-grade precision and a state-of-the-art visual experience.

---

## 🏗️ The Modern Stack

### 🎨 Frontend (The Sovereign Interface)
- **Framework**: React 18 (Vite-powered)
- **State Engine**: Zustand (Atomic & Persistent Store)
- **Fluid UI**: Framer Motion (Institutional Micro-animations)
- **Design Core**: **"Aura Terminal" Design System** (Bloomberg meets Web3)
- **Premium UX**: High-fidelity skeleton loaders, animated gem logos, glassmorphism.

### ⚙️ Backend (The Compliance Engine)
- **Runtime**: Node.js & Express (ESM)
- **Persistence**: MongoDB & Mongoose (PRO User Status & History)
- **On-chain Core**: **Etherscan V2 API** (Multi-chain Multi-vector Auditing)
- **Alchemy SDK**: Enhanced Metadata & Portfolio Discovery
- **Price Engine**: **CoinGecko, Coinlayer & CryptoCompare** (Tiered Pricing Resilience)
- **Report Forge**: PDFKit (Premium Audit Report Generation)
- **Payments**: Razorpay (Secure Compliance/PRO Gateway)

---

## 💎 Key Production Features

### 1. Unified Institutional Audit (Etherscan V2)
Our reconciliation engine now utilizes the **Etherscan V2 API** for ultra-fast, multi-vector auditing. It automatically identifies and cross-references **Normal ETH** and **ERC-20 Token** transfers, building a unified ledger from the Ethereum mainnet for a 360-degree view of your VDA (Virtual Digital Asset) history.

### 2. High-Fidelity Loading Experience
Featuring the **"Aura Terminal"** design logic:
- **Animated Gem Logo**: A 3-stop floating gradient SVG (`violet → purple → pink`) with ambient glow rings.
- **Glassmorphic Skeleton Loaders**: Context-aware shimmer cards for Portfolio, Tax, and Report states.
- **Indeterminate Progress Navigation**: A thin, high-contrast violet progress bar at the top of every analysis cycle.

### 3. MVP Tax Compliance Engine (Section 115BBH)
- **Section 115BBH**: Applies the flat 30% tax on all VDA gains with zero loss set-off.
- **Streamlined Reconciliation**: Direct classification of asset transfers into **Buy/Sell** vectors with real-time INR valuation.
- **Section 194S**: Automatically tracks 1% TDS liabilities on sales volumes exceeding ₹10,000.
- **Unified INR Value Mapping**: Restored full visibility of historical pricing in the UI by synchronizing on-chain data with verified accounting keys (`totalBuyINR`, `totalSellINR`, `totalProfit`).

### 4. Consolidated Valuation API
A high-performance "One-Call" architecture (`/api/value/:address`) that:
- **Discovers** all token balances via Alchemy.
- **Values** them using institutional market rates.
- **Aggregates** total USD and INR net worth in a single atomic transaction.

## 📊 Example Output (Institutional Node)

This is the high-fidelity JSON payload generated during a standard institutional audit cycle:

```json
{
  "totalValueINR": "₹2,45,000",
  "totalValueUSD": "$3,000",
  "tax": "₹24,000"
}
```

👉 **This is the conversion weapon:** Instantly reconcile global blockchain assets into verified India Tax compliance data.

---

## 🔄 Data Architecture

```mermaid
graph TD
    A[User Wallet Address] -->|Submit| B(React Frontend)
    B -->|Unified API Request| C[Express Backend]
    
    subgraph "External Providers"
    D[Etherscan V2 / Alchemy]
    E[CoinGecko / Coinlayer]
    F[MongoDB Storage]
    end
    
    C -->|Fetch Portfolio + History| D
    C -->|Compute INR/USD Value| E
    C -->|Verify PRO Status| F
    
    C -->|Aura Terminal UI| B
    C -->|MVP Tax Logic| G{Tax Engine}
    G -->|30% VDA Tax| H[Liability Report]
    G -->|1% TDS Mapping| I[TDS Ledger]
    
    H & I -->|Combined Audit JSON| B
    B -->|PRO Check| J{Access Wall}
    
    J -->|Free| K[Blurred Values + Preview]
    J -->|PRO| L[CA-Ready PDF + Full Ledger]
```

---

## 🚀 Step-by-Step Setup

### 1. Prerequisites
- **Node.js** (v18.0+)
- **MongoDB** (Local or Atlas instance)
- **Terminal Access** (PowerShell or Bash)

### 2. Environment Configuration
Create a `.env` file in the `/backend` directory:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/cryptosense
ALCHEMY_API_KEY=your_alchemy_key
ETHERSCAN_API_KEY=your_etherscan_key_v2
COINLAYER_API_KEY=your_coinlayer_key
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=your_secret_...
```

---

## 📂 Project Structure

```text
cryptosense/
├── backend/
│   ├── routes/         # Unified Value, Tax, & Portfolio API
│   ├── services/       # Etherscan V2, Alchemy, & Price Engine
│   └── server.js       # Express ESM Entry Point
├── frontend/
│   ├── src/
│   │   ├── pages/      # Home, Dashboard, LoadingScreen, Report
│   │   ├── store/      # Zustand Global State persistence
│   │   └── index.css   # Aura Terminal Global Styles
└── README.md           # Documentation
```

---

### 🛡️ Security & Institutional Stability
- **Etherscan V2 Migration**: Future-proof auditing using the latest Etherscan multichain endpoints.
- **Multi-Provider Resilience**: Pricing falls back from **CoinGecko** to **Coinlayer/CryptoCompare** automatically.
- **Audit Fingerprinting**: Every reconciliation is anchored to a unique Audit ID for verification.

---

*Disclaimer: CryptoSense is a compliance helper tool. High-value crypto audits should always be reviewed by a certified Chartered Accountant.*
