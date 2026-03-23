import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import portfolioRoutes from "./routes/portfolio.js";
import valueRoutes from "./routes/value.js";
import taxRoutes from "./routes/tax.js";
import paymentRoutes from "./routes/payment.js";
import transactionRoutes from "./routes/transactions.js"; // New endpoint

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Database Connection (Optional for now)
const MONGO_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/cryptosense";
mongoose
  .connect(MONGO_URI, { serverSelectionTimeoutMS: 2000 })
  .then(() => console.log("🍃 MongoDB Connected Successfully"))
  .catch((err) => {
    // Silent fail – if mongo isn't local, just use the app
    console.warn("⚠️  Local MongoDB not found. Persistent users disabled.");
  });

// Routes
app.use("/api/portfolio", portfolioRoutes);
app.use("/api/value", valueRoutes);
app.use("/api/tax", taxRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/transactions", transactionRoutes); // Unified history endpoint

app.get("/", (req, res) => {
  res.json({ message: "CryptoSense API running 🚀", version: "2.1" });
});

// Robust Error Handling for Port
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`🚀 CryptoSense server running on http://localhost:${PORT}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use. Please close the other process or use a different port.`);
    process.exit(1);
  } else {
    console.error("❌ Server Error:", err.message);
  }
});

process.on('unhandledRejection', (reason) => {
  console.error('❌ Unhandled Rejection:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err.message);
  process.exit(1);
});