import { getEnrichedTokens } from "./services/alchemy.js";
import { fetchPrices } from "./services/priceService.js";
import dotenv from "dotenv";
import fs from "fs";
dotenv.config();

const testAddr = "0x71C7656EC7ab88b098defB751B7401B5f6d8976F";

try {
  const tokens = await getEnrichedTokens(testAddr);
  console.log("Tokens found:", tokens.length);
  
  if (tokens.length === 0) {
    fs.writeFileSync("value_test.log", "No tokens found for address.");
  } else {
    const symbols = tokens.map(t => t.symbol);
    const prices = await fetchPrices(symbols);
    let totalINR = 0;
    tokens.forEach(t => {
      const p = prices[t.symbol?.toUpperCase()]?.inr || 0;
      totalINR += t.balance * p;
    });
    fs.writeFileSync("value_test.log", `Total tokens: ${tokens.length}\nTotal INR: ${totalINR}`);
  }
  process.exit(0);
} catch (err) {
  fs.writeFileSync("value_test.log", `ERROR: ${err.message}\n${err.stack}`);
  process.exit(1);
}
