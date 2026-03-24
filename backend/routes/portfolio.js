import express from "express";
import { getEnrichedTokens } from "../services/alchemy.js";
import { calculatePortfolioValue } from "../services/valueCalculator.js";
import { convertFromINR } from "../services/currencyConverter.js";

const router = express.Router();

/**
 * GET /api/portfolio/:address
 * Returns token balances + total portfolio value in INR + global currency conversions
 */
router.get("/:address", async (req, res) => {
  const { address } = req.params;

  if (!address || !address.startsWith("0x")) {
    return res.status(400).json({ error: "Invalid Ethereum address" });
  }

  try {
    // 1. Fetch token balances from Alchemy
    const tokens = await getEnrichedTokens(address);

    // 2. Calculate INR/USD values via CoinGecko
    const valuation = await calculatePortfolioValue(tokens);

    // 3. Convert totalINR to global currencies (called once, cached 10 min)
    const global = await convertFromINR(valuation.totalINR);

    // 4. Return combined response
    res.json({
      address,
      totalINR: valuation.totalINR,
      totalUSD: valuation.totalUSD,
      global,          // {  base: "INR", conversions: { USD, EUR, GBP, AED, JPY } }
      tokens: valuation.tokens,
    });
  } catch (err) {
    console.error("Portfolio fetch failed:", err.message);
    res.status(500).json({ error: "Failed to fetch portfolio data", detail: err.message });
  }
});

export default router;