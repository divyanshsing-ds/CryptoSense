import express from "express";
import { getTransactionHistory } from "../services/etherscan.js";
import { fetchPrices, getCoinGeckoId } from "../services/priceService.js";

const router = express.Router();

/**
 * Requirement: Create MVP API /api/tax/:address
 * Uses transaction data, classifies incoming=buy, outgoing=sell.
 * Calculates: totalBuy, totalSell, profit, tax (30%).
 * Optimized for Frontend Report.jsx: needs 'summary' wrapper and 'INR' keys.
 */
router.get("/:address", async (req, res) => {
  const { address } = req.params;

  if (!address || !address.startsWith("0x")) {
    return res.status(400).json({ error: "Invalid Ethereum address" });
  }

  try {
    // 1. Fetch raw transaction data (from Etherscan V2)
    const transactions = await getTransactionHistory(address);
    if (!transactions || transactions.length === 0) {
      return res.json({ 
        transactions: [],
        summary: { totalBuyINR: 0, totalSellINR: 0, totalProfit: 0, taxPayable: 0, tdsPayable: 0 } 
      });
    }

    // 2. Fetch Prices for calculation
    const symbols = [...new Set(transactions.map(t => t.tokenSymbol))];
    const coinIds = symbols.map(getCoinGeckoId).filter(Boolean);
    const prices = await fetchPrices(coinIds);

    let totalBuyINR = 0;
    let totalSellINR = 0;

    // 3. Classify and Calculate (MVP logic)
    const enrichedTransactions = transactions.map(tx => {
      const id = getCoinGeckoId(tx.tokenSymbol);
      const priceINR = (id && prices[id]?.inr) ? prices[id].inr : 0;
      const valueINR = tx.value * priceINR;

      // Classify based on address matching (from Etherscan V2 normalized data)
      const type = tx.to?.toLowerCase() === address.toLowerCase() ? "BUY" : "SELL";

      if (type === "BUY") {
        totalBuyINR += valueINR;
      } else {
        totalSellINR += valueINR;
      }

      return {
        ...tx,
        type,
        priceINR,
        valueINR: parseFloat(valueINR.toFixed(2))
      };
    });

    const totalProfit = Math.max(0, totalSellINR - totalBuyINR);
    const taxPayable = totalProfit * 0.30;
    const tdsPayable = totalSellINR * 0.01; // India 1% TDS baseline for MVP

    // 4. Return Output Requirement Match for Report.jsx
    res.json({
      transactions: enrichedTransactions,
      summary: {
        totalBuyINR: parseFloat(totalBuyINR.toFixed(2)),
        totalSellINR: parseFloat(totalSellINR.toFixed(2)),
        totalProfit: parseFloat(totalProfit.toFixed(2)),
        taxPayable: parseFloat(taxPayable.toFixed(2)),
        tdsPayable: parseFloat(tdsPayable.toFixed(2)),
        taxRate: "30%",
        financialYear: "FY 2024-25"
      }
    });

  } catch (err) {
    console.error("MVP Tax route error:", err.message);
    res.status(500).json({ error: "Failed to calculate MVP tax", detail: err.message });
  }
});

export default router;
