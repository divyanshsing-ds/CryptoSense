// Currency Converter — INR → Global Currencies via exchangerate-api.com
// Caches rates for 10 minutes to avoid redundant API calls

const EXCHANGE_API_URL = "https://api.exchangerate-api.com/v4/latest/INR";
const CURRENCIES = ["USD", "EUR", "GBP", "AED", "JPY"];

// Simple in-memory cache
let ratesCache = null;
let cacheTimestamp = null;
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

/**
 * Fetch exchange rates with caching
 * Returns { USD: 0.012, EUR: 0.011, GBP: 0.0096, AED: 0.044, JPY: 1.75 }
 */
async function getExchangeRates() {
  // Return cached rates if still fresh
  if (ratesCache && cacheTimestamp && (Date.now() - cacheTimestamp < CACHE_TTL_MS)) {
    return ratesCache;
  }

  const res = await fetch(EXCHANGE_API_URL);
  if (!res.ok) throw new Error(`Exchange rate API error: ${res.status}`);

  const data = await res.json();
  if (!data.rates) throw new Error("Invalid response from exchange rate API");

  // Cache only the currencies we need
  ratesCache = {};
  CURRENCIES.forEach(c => {
    ratesCache[c] = data.rates[c] || 0;
  });
  cacheTimestamp = Date.now();

  return ratesCache;
}

/**
 * Convert a given INR amount to major global currencies
 * @param {number} totalINR
 * @returns {{ base, totalINR, conversions: { USD, EUR, GBP, AED, JPY } }}
 */
export const convertFromINR = async (totalINR) => {
  let rates = {};

  try {
    rates = await getExchangeRates();
  } catch (err) {
    console.error("Currency conversion failed:", err.message);
    // Graceful fallback — don't break the main response
    return {
      base: "INR",
      totalINR,
      conversions: null,
      error: "Exchange rate unavailable"
    };
  }

  const conversions = {};
  CURRENCIES.forEach(c => {
    // Round JPY to 0 decimals, others to 2
    const raw = totalINR * (rates[c] || 0);
    conversions[c] = c === "JPY" ? Math.round(raw) : parseFloat(raw.toFixed(2));
  });

  return {
    base: "INR",
    totalINR,
    conversions
  };
};
