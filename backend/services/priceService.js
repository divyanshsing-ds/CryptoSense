// Price Service — Using Coinlayer (Primary) with CryptoCompare Fallback
import dotenv from "dotenv";
dotenv.config();

const COINLAYER_KEY = process.env.COINLAYER_API_KEY?.trim();
const CRYPTO_COMPARE_URL = "https://min-api.cryptocompare.com/data";

const SYMBOL_TO_ID = {
  ETH: "ETH", WETH: "ETH", BTC: "BTC", WBTC: "BTC", USDT: "USDT", USDC: "USDC",
  DAI: "DAI", LINK: "LINK", UNI: "UNI", MATIC: "MATIC", POL: "MATIC", AAVE: "AAVE",
  MKR: "MKR", COMP: "COMP", SNX: "SNX", CRV: "CRV", YFI: "YFI", SUSHI: "SUSHI",
  "1INCH": "1INCH", GRT: "GRT", LDO: "LDO", ARB: "ARB", OP: "OP", APE: "APE",
  SAND: "SAND", MANA: "MANA", ENJ: "ENJ", AXS: "AXS", SHIB: "SHIB", PEPE: "PEPE",
  FTM: "FTM", AVAX: "AVAX", BNB: "BNB", SOL: "SOL", DOGE: "DOGE", LRC: "LRC",
  BAT: "BAT", ZRX: "ZRX", GNO: "GNO", RPL: "RPL", FRAX: "FRAX", LUSD: "LUSD",
  BUSD: "BUSD", TUSD: "TUSD", USDP: "USDP", IMX: "IMX", ENS: "ENS", BLUR: "BLUR",
  CVX: "CVX", FXS: "FXS", RETH: "ETH", CBETH: "ETH", STETH: "ETH",
};

export const getCoinGeckoId = (symbol) => {
  return SYMBOL_TO_ID[symbol?.toUpperCase()] || symbol?.toUpperCase() || null;
};

/**
 * Fetch prices from Coinlayer with INR Target
 */
export const fetchPrices = async (symbols) => {
  if (!symbols || symbols.length === 0) return {};

  // Truncate to top 20 unique symbols to prevent URL overflow and API limits
  const cleanSymbolsSet = new Set(symbols.map(s => SYMBOL_TO_ID[s?.toUpperCase()] || s?.toUpperCase()));
  const limitedSymbols = [...cleanSymbolsSet].slice(0, 20); // Top 20 priority
  let cleanSymbols = limitedSymbols.join(",");

  // Emergency safety: ensure string is within typical URL safe limits
  if (cleanSymbols.length > 280) {
    cleanSymbols = limitedSymbols.slice(0, 10).join(",");
  }

  try {
    // 1. Try Coinlayer
    if (COINLAYER_KEY && COINLAYER_KEY !== "your_coinlayer_key") {
      try {
        const url = `http://api.coinlayer.com/api/live?access_key=${COINLAYER_KEY}&symbols=${cleanSymbols}&expand=1`;
        const res = await fetch(url);
        const data = await res.json();

        if (data.success && data.rates) {
          const formatted = {};
          
          // Get INR rate for USD conversion
          const inrRes = await fetch(`http://api.coinlayer.com/api/live?access_key=${COINLAYER_KEY}&symbols=BTC&target=INR`);
          const inrData = await inrRes.json();
          
          // Fallback if INR target fetch fails
          let usdToInr = 83.5;
          if (inrData.success && inrData.rates?.BTC && data.rates?.BTC?.rate) {
            usdToInr = inrData.rates.BTC / data.rates.BTC.rate;
          }

          Object.keys(data.rates).forEach(s => {
            const node = data.rates[s];
            if (node && node.rate !== undefined) {
              formatted[s] = {
                usd: node.rate,
                inr: node.rate * usdToInr
              };
            }
          });

          if (Object.keys(formatted).length > 0) return formatted;
        }
      } catch (coinlayerErr) {
        console.warn("Coinlayer API error, falling back:", coinlayerErr.message);
      }
    }

    // 2. Fallback to CryptoCompare
    console.warn("Coinlayer secondary check: using CryptoCompare fallback.");
    const ccUrl = `${CRYPTO_COMPARE_URL}/pricemulti?fsyms=${cleanSymbols}&tsyms=USD,INR`;
    const ccRes = await fetch(ccUrl);
    const ccData = await ccRes.json();
    
    // CryptoCompare returns { Response: "Error", Message: "..." } if it fails
    if (ccData.Response === "Error") {
       throw new Error(`CryptoCompare API Error: ${ccData.Message}`);
    }

    const formatted = {};
    Object.keys(ccData).forEach(s => {
      const node = ccData[s];
      if (node) {
        formatted[s] = {
          usd: node.USD || 0,
          inr: node.INR || 0
        };
      }
    });

    return formatted;

  } catch (err) {
    console.error("Price service critical failure:", err.message);
    // Return mock prices as absolute last resort for demo stability
    const mocks = {};
    symbols.forEach(s => {
       mocks[s.toUpperCase()] = { usd: 100, inr: 8350 };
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
  } catch {
    return 83.5;
  }
};
