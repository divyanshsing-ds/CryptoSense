import express from "express";
import { calculateTax } from "../services/taxCalculator.js";
import { generateTaxPDF } from "../services/pdfService.js";

const router = express.Router();

/**
 * Requirement: Create Audit-Ready API /api/tax/:address
 * Uses the taxCalculator service to return a structured reconciliation report.
 * Output: { transactions: [], summary: { totalBuyINR, totalSellINR, totalProfit, taxPayable, tdsPayable, financialYear } }
 */
router.get("/:address", async (req, res) => {
  const { address } = req.params;

  if (!address || !address.startsWith("0x")) {
    return res.status(400).json({ error: "Invalid Ethereum address" });
  }

  try {
    const report = await calculateTax(address);
    res.json(report);
  } catch (err) {
    console.error("Tax route error:", err.message);
    res.status(500).json({ error: "Failed to generate tax report", detail: err.message });
  }
});

/**
 * Requirement: Create API /api/tax/pdf/:address
 * Uses PDFKit to generate a downloadable Audit Report.
 */
router.get("/pdf/:address", async (req, res) => {
  const { address } = req.params;

  if (!address || !address.startsWith("0x")) {
    return res.status(400).json({ error: "Invalid Ethereum address" });
  }

  try {
    // 1. Get the data
    const data = await calculateTax(address);

    // 2. Generate PDF Buffer
    const pdfBuffer = await generateTaxPDF(address, data);

    // 3. Set headers and stream result
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=CryptoSense_Audit_${address.slice(0, 8)}.pdf`);
    res.send(pdfBuffer);
    
  } catch (err) {
    console.error("PDF generation error:", err.message);
    res.status(500).json({ error: "Failed to generate PDF report", detail: err.message });
  }
});

export default router;
