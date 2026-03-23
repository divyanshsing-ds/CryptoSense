import express from "express";
import Razorpay from "razorpay";
import crypto from "crypto";
import User from "../models/User.js";

const router = express.Router();

// Check if Razorpay is configured
const isRazorpayConfigured = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const isOk = keyId && keyId.length > 5 && keySecret && keySecret.length > 5;
  console.log(`[Payment] Razorpay Config Check: ${isOk ? "ACTIVE" : "MOCK MODE"}`);
  return isOk;
};

// GET /api/payment/status/:address
// Check if a user is PRO
router.get("/status/:address", async (req, res) => {
  const { address } = req.params;
  try {
    const user = await User.findOne({ address: address.toLowerCase() });
    res.json({ isPro: user ? user.isPro : false });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch user status" });
  }
});

// POST /api/payment/create
// Creates a Razorpay order (or returns mock in dev)
router.post("/create", async (req, res) => {
  const { plan } = req.body; // "monthly" | "yearly"

  const PLANS = {
    monthly: { amount: 19900, currency: "INR", description: "CryptoSense Pro - Monthly" },
    yearly:  { amount: 99900, currency: "INR", description: "CryptoSense Pro - Yearly" },
  };

  const selected = PLANS[plan] || PLANS.monthly;

  // Dev / no-key mode → return mock order immediately
  if (!isRazorpayConfigured()) {
    return res.json({
      id: `mock_order_${Date.now()}`,
      amount: selected.amount,
      currency: selected.currency,
      description: selected.description,
      mock: true,
    });
  }

  try {
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const order = await razorpay.orders.create({
      amount: selected.amount,
      currency: selected.currency,
      receipt: `cryptosense_${Date.now()}`,
    });

    res.json(order);
  } catch (err) {
    console.error("Razorpay create error:", err.message);
    res.status(500).json({ error: "Payment creation failed" });
  }
});

// POST /api/payment/verify
// Verify Razorpay payment signature and upgrade user
router.post("/verify", async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, address } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !address) {
    return res.status(400).json({ error: "Missing payment verification data" });
  }

  try {
    const secret = process.env.RAZORPAY_KEY_SECRET || "mock_secret";
    
    // Verifying signature
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const isValid = expectedSignature === razorpay_signature || razorpay_order_id.startsWith("mock_order");

    if (isValid) {
      // UPGRADE USER TO PRO
      console.log(`[Payment] Success: Upgrading ${address} to PRO`);

      await User.findOneAndUpdate(
        { address: address.toLowerCase() },
        { 
          isPro: true,
          $push: { 
            paymentDetails: { 
              orderId: razorpay_order_id, 
              paymentId: razorpay_payment_id,
              signature: razorpay_signature
            }
          }
        },
        { upsert: true, new: true }
      );

      res.json({ success: true, message: "Payment verified & Upgraded to PRO ✅", isPro: true });
    } else {
      res.status(400).json({ success: false, error: "Payment verification failed" });
    }
  } catch (err) {
    console.error("Verify error:", err.message);
    res.status(500).json({ error: "Verification error" });
  }
});

export default router;
