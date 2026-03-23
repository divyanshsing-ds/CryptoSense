import express from "express";
import { getEnrichedTokens } from "../services/alchemy.js";

const router = express.Router();

/**
 * GET /api/portfolio/:address
 * Return format Requirement: 
 * { address: string, tokens: [ { symbol, name, balance } ] }
 */
router.get("/:address", async (req, res) => {
  const { address } = req.params;

  // Basic address validation
  if (!address || !address.startsWith("0x")) {
    return res.status(400).json({ error: "Invalid Ethereum address" });
  }

  try {
    const tokens = await getEnrichedTokens(address);
    // Requirement match: { address, tokens }
    res.json({ address, tokens });
  } catch (err) {
    console.error("Portfolio fetch failed:", err.message);
    res.status(500).json({ error: "Failed to fetch portfolio data", detail: err.message });
  }
});

export default router;