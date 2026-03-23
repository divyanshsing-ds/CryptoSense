import express from "express";
import { getTransactionHistory } from "../services/etherscan.js";

const router = express.Router();

/**
 * GET /api/transactions/:address
 * Requirements: 
 * - Fetch Normal + ERC-20 transfers
 * - Sort descending and limit to top 100
 * - Clean structure: { hash, from, to, value, tokenSymbol, timestamp }
 */
router.get("/:address", async (req, res) => {
  const { address } = req.params;

  if (!address || !address.startsWith("0x")) {
    return res.status(400).json({ error: "Invalid Ethereum address" });
  }

  try {
    const transactions = await getTransactionHistory(address);
    res.json({ address, transactions, count: transactions.length });
  } catch (err) {
    console.error("Transactions API Error:", err.message);
    res.status(500).json({ error: "Failed to fetch transaction history", detail: err.message });
  }
});

export default router;
