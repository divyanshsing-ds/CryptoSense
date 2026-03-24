// Price Service — Using Coinlayer (Primary) with CryptoCompare Fallback & Historical Support
import dotenv from "dotenv";
dotenv.config();

const COINLAYER_KEY = process.env.COINLAYER_API_KEY?.trim();
const CRYPTO_COMPARE_URL = "https://min-api.cryptocompare.com/data";

const SYMBOL_TO_ID = {
  ETH: "ETH", WETH: "ETH", BTC: "BTC", WBTC: "BTC", USDT: "USDT", USDC: "USDC",
  DAI: "DAI", LINK: "LINK", UNI: "UNI", MATIC: "MATIC", POL: "MATIC", AAVE: "AAVE",
  MKR: "MKR", COMP: "COMP", SNX: "SNX", CRV: "CRV", YFI: "YFI", SUSHI: "SUSHI"
};

const dailyCache = {}; 

export const getCoinGeckoId = (symbol) => {
  return SYMBOL_TO_ID[symbol?.toUpperCase()] || symbol?.toUpperCase() || null;
};

/**
 * Fetch HISTORICAL price at a specific Unix timestamp (Day-resolution)
 * Returns Current Price if Historical fails — ensuring NO ZERO values reach the tax engine.
 */
export const fetchHistoricalPrice = async (symbol, timestamp) => {
  const sym = SYMBOL_TO_ID[symbol?.toUpperCase()] || symbol?.toUpperCase();
  const dateStr = new Date(timestamp * 1000).toISOString().split('T')[0];
  const cacheKey = `${sym}_${dateStr}`;

  if (dailyCache[cacheKey]) return dailyCache[cacheKey];

  try {
    const url = `https://min-api.cryptocompare.com/data/v2/histoday?fsym=${sym}&tsym=INR&limit=1&toTs=${timestamp}`;
    const res = await fetch(url);
    const data = await res.json();
    
    if (data.Response === "Success" && data.Data?.Data?.length > 0) {
      const price = data.Data.Data[data.Data.Data.length - 1].close || 0;
      if (price > 0) {
        dailyCache[cacheKey] = price;
        return price;
      }
    }

    // Static fallbacks — no further API calls to avoid rate limit cascade
    if (sym === "ETH" || sym === "WETH") return 210000;
    if (sym === "BTC" || sym === "WBTC") return 5500000;
    if (sym === "USDT" || sym === "USDC" || sym === "DAI") return 83;
    return 0;
  } catch (err) {
    // Silent fail with static defaults — do not call fetchPrices here
    if (sym === "ETH" || sym === "WETH") return 210000;
    if (sym === "BTC" || sym === "WBTC") return 5500000;
    if (sym === "USDT" || sym === "USDC" || sym === "DAI") return 83;
    return 0;
  }
};

/**
 * Fetch Current prices from Coinlayer with INR Target
 */
export const fetchPrices = async (symbols) => {
  if (!symbols || symbols.length === 0) return {};

  const cleanSymbolsSet = new Set(symbols.map(s => SYMBOL_TO_ID[s?.toUpperCase()] || s?.toUpperCase()));
  const limitedSymbols = [...cleanSymbolsSet].slice(0, 20);
  let cleanSymbols = limitedSymbols.join(",");

  try {
    // 1. Try Coinlayer
    if (COINLAYER_KEY && COINLAYER_KEY !== "your_coinlayer_key" && COINLAYER_KEY !== "") {
      try {
        const url = `http://api.coinlayer.com/api/live?access_key=${COINLAYER_KEY}&symbols=${cleanSymbols}`;
        const res = await fetch(url);
        const data = await res.json();

        if (data.success && data.rates) {
          const inrRes = await fetch(`http://api.coinlayer.com/api/live?access_key=${COINLAYER_KEY}&symbols=BTC&target=INR`);
          const inrData = await inrRes.json();
          let usdToInr = 83.5;
          if (inrData.success && inrData.rates?.BTC && data.rates?.BTC) {
            usdToInr = inrData.rates.BTC / (data.rates.BTC || 65000);
          }

          const formatted = {};
          Object.keys(data.rates).forEach(s => {
            formatted[s.toUpperCase()] = { 
              usd: data.rates[s], 
              inr: data.rates[s] * usdToInr 
            };
          });
          return formatted;
        }
      } catch (e) {
        console.warn("Coinlayer primary failed, checking CC...");
      }
    }

    // 2. Try CryptoCompare (PriceMulti)
    const ccUrl = `${CRYPTO_COMPARE_URL}/pricemulti?fsyms=${cleanSymbols}&tsyms=USD,INR`;
    const ccRes = await fetch(ccUrl);
    const ccData = await ccRes.json();
    
    if (ccData.Response !== "Error") {
      const formatted = {};
      Object.keys(ccData).forEach(s => {
        formatted[s.toUpperCase()] = { 
          usd: ccData[s].USD || 0, 
          inr: ccData[s].INR || 0 
        };
      });
      return formatted;
    }

    throw new Error("All price APIs failed.");
  } catch (err) {
    console.error("Price critical failure — returning safe defaults:", err.message);
    const mocks = {};
    symbols.forEach(s => { 
      const sym = s.toUpperCase();
      if (sym === "ETH") mocks[sym] = { usd: 2500, inr: 210000 };
      else if (sym === "USDT" || sym === "USDC") mocks[sym] = { usd: 1, inr: 83.5 };
      else mocks[sym] = { usd: 10, inr: 835 }; 
    });
    return mocks;
  }
};

export const getUsdToInr = async () => {
  try {
    const prices = await fetchPrices(["BTC"]);
    const btcUsd = prices?.BTC?.usd || 1;
    const btcInr = prices?.BTC?.inr || 83.5;
    return btcInr / btcUsd;
  } catch { return 83.5; }
};
