// Portfolio Value Calculator — CoinGecko Prices × Alchemy Balances
// Returns totalINR, totalUSD, and per-token breakdown

const COINGECKO_URL = "https://api.coingecko.com/api/v3/simple/price";

// Symbol → CoinGecko ID map
const SYMBOL_TO_CG_ID = {
  ETH:   "ethereum",
  WETH:  "weth",
  BTC:   "bitcoin",
  WBTC:  "wrapped-bitcoin",
  USDT:  "tether",
  USDC:  "usd-coin",
  DAI:   "dai",
  LINK:  "chainlink",
  UNI:   "uniswap",
  MATIC: "matic-network",
  POL:   "matic-network",
  AAVE:  "aave",
  MKR:   "maker",
  COMP:  "compound-governance-token",
  SNX:   "havven",
  CRV:   "curve-dao-token",
  YFI:   "yearn-finance",
  SUSHI: "sushi",
  GRT:   "the-graph",
  LDO:   "lido-dao",
  ARB:   "arbitrum",
  OP:    "optimism",
  APE:   "apecoin",
  SHIB:  "shiba-inu",
  PEPE:  "pepe",
  ENS:   "ethereum-name-service",
  IMX:   "immutable-x",
  BLUR:  "blur",
  LRC:   "loopring",
  BAT:   "basic-attention-token",
  ZRX:   "0x",
};

/**
 * Fetch prices from CoinGecko for a list of CoinGecko IDs
 * Returns { "ethereum": { usd: 2500, inr: 210000 }, ... }
 */
async function fetchCoinGeckoPrices(cgIds) {
  if (!cgIds || cgIds.length === 0) return {};

  const ids = [...new Set(cgIds)].join(",");
  const url = `${COINGECKO_URL}?ids=${ids}&vs_currencies=usd,inr`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`CoinGecko API error: ${res.status}`);

  const data = await res.json();
  return data; // { "ethereum": { usd: ..., inr: ... }, ... }
}

/**
 * Main function: takes an array of { symbol, balance } tokens
 * and returns portfolio value breakdown
 */
export const calculatePortfolioValue = async (tokens) => {
  if (!tokens || tokens.length === 0) {
    return { totalINR: 0, totalUSD: 0, tokens: [] };
  }

  // 1. Map symbols to CoinGecko IDs
  const cgIdBySymbol = {};
  tokens.forEach(t => {
    const sym = t.symbol?.toUpperCase();
    const cgId = SYMBOL_TO_CG_ID[sym];
    if (cgId) cgIdBySymbol[sym] = cgId;
  });

  const uniqueIds = [...new Set(Object.values(cgIdBySymbol))];

  // 2. Fetch prices from CoinGecko
  let priceData = {};
  try {
    priceData = await fetchCoinGeckoPrices(uniqueIds);
  } catch (err) {
    console.error("CoinGecko fetch failed:", err.message);
    // Return 0 values safely instead of crashing
  }

  // 3. Calculate per-token values
  let totalINR = 0;
  let totalUSD = 0;

  const breakdown = tokens.map(t => {
    const sym = t.symbol?.toUpperCase();
    const cgId = cgIdBySymbol[sym];
    const prices = cgId ? priceData[cgId] : null;

    const priceINR = prices?.inr || 0;
    const priceUSD = prices?.usd || 0;
    const balance = Number(t.balance) || 0;

    const valueINR = balance * priceINR;
    const valueUSD = balance * priceUSD;

    totalINR += valueINR;
    totalUSD += valueUSD;

    return {
      symbol: t.symbol,
      name: t.name || t.symbol,
      balance,
      priceINR,
      priceUSD,
      valueINR: Math.round(valueINR),
      valueUSD: parseFloat(valueUSD.toFixed(2)),
    };
  });

  return {
    totalINR: Math.round(totalINR),
    totalUSD: parseFloat(totalUSD.toFixed(2)),
    tokens: breakdown,
  };
};
