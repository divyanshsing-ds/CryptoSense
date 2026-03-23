import { calculateTax } from "./services/taxCalculator.js";
import dotenv from "dotenv";
dotenv.config();

import fs from "fs";

try {
  const testAddr = "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045"; // Vitalik
  const res = await calculateTax(testAddr);
  const output = `Summary: ${JSON.stringify(res.summary, null, 2)}\nTx Count: ${res.transactions.length}`;
  fs.writeFileSync("test_output.log", output);
  process.exit(0);
} catch (err) {
  fs.writeFileSync("test_output.log", `ERROR: ${err.message}\n${err.stack}`);
  process.exit(1);
}
