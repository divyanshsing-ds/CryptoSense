// CryptoSense Compliance Engine — FIFO Tax Calculation
import { getRawCombinedTransactions, classifyTransaction } from "./etherscan.js";
import { fetchHistoricalPrice } from "./priceService.js";

const TDS_THRESHOLD_INR = 10000;
const TAX_RATE = 0.30;
const TDS_RATE = 0.01;

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

/**
 * Pre-resolve all unique (symbol, date) pairs we need before processing.
 * This prevents hundreds of parallel API calls and respects rate limits.
 */
async function buildPriceMap(rawTxns) {
  // Collect unique symbol+date pairs
  const needed = new Set();
  rawTxns.forEach(tx => {
    const sym = tx.tokenSymbol || "ETH";
    const dateStr = new Date(parseInt(tx.timeStamp) * 1000).toISOString().split("T")[0];
    needed.add(`${sym}::${dateStr}`);
  });

  // Always need ETH for gas calculation
  const ethDates = new Set();
  rawTxns.forEach(tx => {
    const dateStr = new Date(parseInt(tx.timeStamp) * 1000).toISOString().split("T")[0];
    ethDates.add(dateStr);
  });
  ethDates.forEach(d => needed.add(`ETH::${d}`));

  const priceMap = {};

  // Resolve sequentially with 300ms gap to avoid rate limits
  for (const key of needed) {
    const [sym, dateStr] = key.split("::");
    const ts = Math.floor(new Date(dateStr).getTime() / 1000);
    try {
      const price = await fetchHistoricalPrice(sym, ts);
      priceMap[key] = price || 0;
    } catch {
      priceMap[key] = 0;
    }
    await sleep(300);
  }

  return priceMap;
}

function getPrice(priceMap, symbol, timestamp) {
  const dateStr = new Date(timestamp * 1000).toISOString().split("T")[0];
  return priceMap[`${symbol}::${dateStr}`] || 0;
}

export const calculateTax = async (address) => {
  const rawTxns = await getRawCombinedTransactions(address);
  if (!rawTxns || rawTxns.length === 0) return emptyResult();

  // Limit to 30 most recent transactions to stay within API budget
  const limited = rawTxns.slice(0, 30);

  // 1. Pre-resolve all prices (sequential, cached)
  const priceMap = await buildPriceMap(limited);

  // 2. Group by hash for swap detection
  const hashGroups = {};
  limited.forEach(tx => {
    if (!hashGroups[tx.hash]) hashGroups[tx.hash] = [];
    hashGroups[tx.hash].push(tx);
  });

  // 3. Build audit entries using the pre-resolved price map
  const auditEntries = [];
  Object.keys(hashGroups).forEach(hash => {
    const txs = hashGroups[hash];
    const timestamp = parseInt(txs[0].timeStamp);
    const gasUsed = BigInt(txs[0].gasUsed || "0");
    const gasPrice = BigInt(txs[0].gasPrice || "0");
    const ethPrice = getPrice(priceMap, "ETH", timestamp);
    const totalGasINR = (Number(gasUsed * gasPrice) / 1e18) * ethPrice;
    const isSwap = txs.length > 1;

    txs.forEach(tx => {
      const decimals = parseInt(tx.tokenDecimal) || 18;
      const amount = Number(BigInt(tx.value || "0")) / (10 ** decimals);
      const symbol = tx.tokenSymbol || "ETH";
      const type = classifyTransaction(tx, address);
      const priceINR = getPrice(priceMap, symbol, timestamp);

      auditEntries.push({
        hash, timestamp, type, symbol, amount, isSwap,
        priceINR,
        valueINR: amount * priceINR,
        gasINR: totalGasINR / txs.length
      });
    });
  });

  auditEntries.sort((a, b) => a.timestamp - b.timestamp);

  // 4. FIFO stack matching
  const stacks = {};
  let totalProfit = 0;
  let totalSellVolume = 0;
  let tdsLiabilities = 0;
  const ledger = [];

  auditEntries.forEach(evt => {
    const sym = evt.symbol;
    if (!stacks[sym]) stacks[sym] = [];

    if (evt.type === "BUY") {
      const adjustedCost = (evt.valueINR + evt.gasINR) / (evt.amount || 1);
      stacks[sym].push({ amount: evt.amount, costBasis: adjustedCost });
      ledger.push({ ...evt, gain: 0, status: "BUY" });

    } else if (evt.type === "SELL") {
      let remaining = evt.amount;
      let matchedCost = 0;
      totalSellVolume += evt.valueINR;

      while (remaining > 0 && stacks[sym].length > 0) {
        const oldest = stacks[sym][0];
        if (oldest.amount <= remaining) {
          matchedCost += oldest.amount * oldest.costBasis;
          remaining -= oldest.amount;
          stacks[sym].shift();
        } else {
          matchedCost += remaining * oldest.costBasis;
          oldest.amount -= remaining;
          remaining = 0;
        }
      }

      const matchedAmount = evt.amount - remaining;
      const safeAmount = evt.amount || 1;
      const matchedProceeds = (matchedAmount * evt.priceINR) - (evt.gasINR * (matchedAmount / safeAmount));
      const matchedGain = Math.max(0, matchedProceeds - matchedCost);
      const untrackedGain = Math.max(0, remaining * evt.priceINR - (evt.gasINR * (remaining / safeAmount)));

      const eventGain = matchedGain + untrackedGain;
      totalProfit += eventGain;

      if (evt.valueINR > TDS_THRESHOLD_INR) tdsLiabilities += evt.valueINR * TDS_RATE;

      ledger.push({
        ...evt,
        gain: Math.round(eventGain),
        status: remaining > 0 ? "UNTRACKED" : "FIFO_MATCHED"
      });
    }
  });

  const totalBuyINR = ledger.filter(t => t.type === "BUY").reduce((a, b) => a + b.valueINR, 0);

  return {
    transactions: ledger.reverse(),
    summary: {
      totalBuyINR: Math.round(totalBuyINR),
      totalSellINR: Math.round(totalSellVolume),
      totalProfit: Math.round(totalProfit),
      taxPayable: Math.round(totalProfit * TAX_RATE),
      tdsPayable: Math.round(tdsLiabilities),
      financialYear: "FY 2024-25",
      method: "FIFO + Gas Reconciliation",
      kitnaTax: Math.round(totalProfit * TAX_RATE)
    }
  };
};

const emptyResult = () => ({
  transactions: [],
  summary: { totalBuyINR: 0, totalSellINR: 0, totalProfit: 0, taxPayable: 0, tdsPayable: 0, financialYear: "FY 2024-25" }
});
