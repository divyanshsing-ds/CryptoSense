import express from "express";
import { getEnrichedTokens } from "../services/alchemy.js";
import { fetchPrices, getCoinGeckoId } from "../services/priceService.js";

const router = express.Router();

/**
 * Requirement: Create a new API route /api/value.
 * Accepts: { tokens: [ { symbol: string, balance: number } ] }
 */
router.post("/", async (req, res) => {
  const { tokens } = req.body;

  if (!tokens || !Array.isArray(tokens)) {
    return res.status(400).json({ error: "Invalid token list. Expected { tokens: [...] }" });
  }

  try {
    const COINGECKO_MAP = {
      ETH: "ethereum", WETH: "ethereum", USDT: "tether", USDC: "usd-coin",
      DAI: "dai", BTC: "bitcoin", WBTC: "bitcoin", MATIC: "matic-network", POL: "matic-network"
    };

    const symbols = tokens.map(t => t.symbol.toUpperCase());
    const ids = [...new Set(symbols.map(s => COINGECKO_MAP[s] || s.toLowerCase()))].join(",");

    const cgUrl = `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd,inr`;
    const cgRes = await fetch(cgUrl);
    
    if (!cgRes.ok) throw new Error(`CoinGecko API Error: HTTP ${cgRes.status}`);
    const prices = await cgRes.json();

    let totalUSD = 0;
    let totalINR = 0;

    const enrichedTokens = tokens.map(t => {
      const sym = t.symbol.toUpperCase();
      const id = COINGECKO_MAP[sym] || t.symbol.toLowerCase();
      const priceData = prices[id];

      const priceUSD = priceData?.usd || 0;
      const priceINR = priceData?.inr || 0;
      const valueUSD = t.balance * priceUSD;
      const valueINR = t.balance * priceINR;

      totalUSD += valueUSD;
      totalINR += valueINR;

      return {
        symbol: sym,
        balance: t.balance,
        priceUSD: parseFloat(priceUSD.toFixed(4)),
        valueUSD: parseFloat(valueUSD.toFixed(2)),
        valueINR: parseFloat(valueINR.toFixed(2))
      };
    });

    res.json({
      totalUSD: parseFloat(totalUSD.toFixed(2)),
      totalINR: parseFloat(totalINR.toFixed(2)),
      tokens: enrichedTokens
    });

  } catch (err) {
    console.error("Valuation Route Error:", err.message);
    res.status(500).json({ error: "Valuation engine failure", detail: err.message });
  }
});

/**
 * GET version for Dashboard — Handles full wallet analysis
 */
router.get("/:address", async (req, res) => {
  const { address } = req.params;
  if (!address || !address.startsWith("0x")) {
    return res.status(400).json({ error: "Invalid Ethereum address" });
  }

  try {
    const tokens = await getEnrichedTokens(address);
    const symbols = tokens.map(t => t.symbol);
    const prices = await fetchPrices(symbols);

    let totalUSD = 0;
    let totalINR = 0;

    const tokenValues = tokens.map(token => {
      const priceData = prices[token.symbol?.toUpperCase()];
      const pUSD = priceData?.usd || 0;
      const pINR = priceData?.inr || 0;

      const vUSD = token.balance * pUSD;
      const vINR = token.balance * pINR;

      totalUSD += vUSD;
      totalINR += vINR;

      return {
        ...token,
        priceINR: pINR,
        valueINR: vINR,
        valueUSD: vUSD
      };
    });

    res.json({
      address,
      totalUSD,
      totalINR,
      tokens: tokenValues
    });
  } catch (err) {
    console.error("Value GET route error:", err.message);
    res.status(500).json({ error: "Failed to fetch portfolio value", detail: err.message });
  }
});

export default router;
