// CryptoSense Institutional Tax Engine (India Compliance)
// Rules: 30% flat tax on gains, 1% TDS on sell > ₹10,000, no loss offset
import { getRawCombinedTransactions, classifyTransaction } from "./etherscan.js";
import { fetchPrices, getCoinGeckoId, getUsdToInr } from "./priceService.js";

const TDS_THRESHOLD_INR = 10000;
const TAX_RATE = 0.30;
const TDS_RATE = 0.01;

/**
 * Main tax calculation function with FIFO, Gas Adjustment, and Swap Handling
 */
export const calculateTax = async (address) => {
  const rawTxns = await getRawCombinedTransactions(address);

  if (!rawTxns || rawTxns.length === 0) {
    return emptyResult();
  }

  // 1. Fetch Prices & FX Rates
  const symbols = [...new Set(rawTxns.map((t) => t.tokenSymbol))];
  const coinIds = symbols.map(getCoinGeckoId).filter(Boolean);
  const prices = await fetchPrices(coinIds);
  const usdToInr = await getUsdToInr();

  const priceMap = {};
  symbols.forEach((sym) => {
    const id = getCoinGeckoId(sym);
    if (id && prices[id]) {
      priceMap[sym] = { usd: prices[id].usd || 0, inr: prices[id].inr || 0 };
    }
  });

  // 2. Group by Hash for Swap Handling & Gas Reconciliation
  const groupedByHash = {};
  rawTxns.forEach(tx => {
    if (!groupedByHash[tx.hash]) groupedByHash[tx.hash] = [];
    groupedByHash[tx.hash].push(tx);
  });

  const transactionUnits = [];

  Object.keys(groupedByHash).forEach(hash => {
    const txs = groupedByHash[hash];
    const timestamp = parseInt(txs[0].timeStamp);
    
    // Gas calculation for this transaction hash
    const gasUsed = BigInt(txs[0].gasUsed || "0");
    const gasPrice = BigInt(txs[0].gasPrice || "0");
    const gasETH = Number(gasUsed * gasPrice) / 1e18;
    const gasINR = gasETH * (priceMap["ETH"]?.inr || (83.5 * 2500)); // fallback to estimate

    txs.forEach(tx => {
      const decimals = parseInt(tx.tokenDecimal) || 18;
      const amount = Number(BigInt(tx.value || "0")) / (10 ** decimals);
      const symbol = tx.tokenSymbol || "ETH";
      const type = classifyTransaction(tx, address);
      const unitPrice = priceMap[symbol]?.inr || 0;

      transactionUnits.push({
        hash,
        timestamp,
        type,
        symbol,
        amount,
        unitPrice,
        totalRawValue: amount * unitPrice,
        gasINR: gasINR / txs.length, // split gas among internal transfers
      });
    });
  });

  // Sort chronologically for FIFO
  transactionUnits.sort((a, b) => a.timestamp - b.timestamp);

  // 3. FIFO Logic & Gain Calculation
  const holdingStacks = {}; 
  let totalProfit = 0;
  let totalSellVolume = 0;
  let totalBuyVolume = 0;
  let tdsLiabilities = 0;
  const processedLedger = [];

  transactionUnits.forEach(action => {
    const sym = action.symbol;
    if (!holdingStacks[sym]) holdingStacks[sym] = [];

    if (action.type === "BUY") {
      // REQUIREMENT: Gas fee adjustment to cost basis
      const adjustedCostBasis = action.amount > 0 ? (action.totalRawValue + action.gasINR) / action.amount : action.unitPrice;
      
      holdingStacks[sym].push({
        amount: action.amount,
        costBasis: adjustedCostBasis,
        timestamp: action.timestamp
      });
      
      totalBuyVolume += action.totalRawValue;
      processedLedger.push({ ...action, gain: 0, status: "ACQUIRED" });
    } 
    else if (action.type === "SELL") {
      let remainingToSell = action.amount;
      let totalCostOfMatchedUnits = 0;
      totalSellVolume += action.totalRawValue;

      // Exhaust FIFO queue
      while (remainingToSell > 0 && holdingStacks[sym].length > 0) {
        const oldestEntry = holdingStacks[sym][0];
        
        if (oldestEntry.amount <= remainingToSell) {
          totalCostOfMatchedUnits += oldestEntry.amount * oldestEntry.costBasis;
          remainingToSell -= oldestEntry.amount;
          holdingStacks[sym].shift();
        } else {
          totalCostOfMatchedUnits += remainingToSell * oldestEntry.costBasis;
          oldestEntry.amount -= remainingToSell;
          remainingToSell = 0;
        }
      }

      // ACCURACY FIX: Realized Profit Calculation
      const matchedUnits = action.amount - remainingToSell;
      
      // REQUIREMENT: Gas fee adjustment to sales proceeds (deduction)
      const realizedSalesValue = (matchedUnits * action.unitPrice) - (action.gasINR * (matchedUnits/action.amount));
      const matchedGain = Math.max(0, realizedSalesValue - totalCostOfMatchedUnits);
      
      // Untracked (Cost basis unknown)
      const untrackedGain = Math.max(0, (remainingToSell * action.unitPrice) - (action.gasINR * (remainingToSell/action.amount)));
      
      const combinedGain = matchedGain + untrackedGain;
      totalProfit += combinedGain;

      if (action.totalRawValue > TDS_THRESHOLD_INR) {
        tdsLiabilities += action.totalRawValue * TDS_RATE;
      }

      processedLedger.push({ 
        ...action, 
        gain: parseFloat(combinedGain.toFixed(2)), 
        status: remainingToSell > 0 ? "UNTRACKED_ACQUISITION" : "MATCHED_FIFO",
        matchedUnits,
        untrackedAmount: remainingToSell
      });
    }
  });

  return {
    transactions: processedLedger.reverse().slice(0, 100),
    summary: {
      totalBuyINR: Math.round(totalBuyVolume),
      totalSellINR: Math.round(totalSellVolume),
      totalProfit: Math.round(totalProfit),
      taxPayable: Math.round(totalProfit * TAX_RATE),
      tdsPayable: Math.round(tdsLiabilities),
      financialYear: getCurrentFY(),
      engine: "Institutional FIFO v2.1",
      adjustments: ["Gas Fee Inclusion", "Transaction Grouping", "Section 115BBH Compliant"]
    }
  };
};

const emptyResult = () => ({
  transactions: [],
  summary: { totalBuyINR: 0, totalSellINR: 0, totalProfit: 0, taxPayable: 0, tdsPayable: 0, financialYear: getCurrentFY() }
});

const getCurrentFY = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  return (month >= 4) ? `FY ${year}-${String(year + 1).slice(-2)}` : `FY ${year - 1}-${String(year).slice(-2)}`;
};
