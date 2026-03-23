/**
 * Etherscan Transaction Service (V2 Compliance)
 */

const ETH_KEY = process.env.ETHERSCAN_API_KEY?.trim();
const ETHERSCAN_BASE_URL = "https://api.etherscan.io/v2/api";

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const fetchEtherscan = async (params) => {
  const query = new URLSearchParams({
    chainid: "1", 
    ...params,
    apikey: ETH_KEY || "YourApiKeyToken",
  });
  
  const res = await fetch(`${ETHERSCAN_BASE_URL}?${query}`);
  if (!res.ok) throw new Error(`Etherscan HTTP Error: ${res.status}`);
  
  const data = await res.json();
  const status = String(data.status);
  const message = String(data.message || "").toLowerCase().trim();
  
  if (status !== "1") {
    if (message.includes("no transactions found") || message === "no transactions found") {
      return [];
    }
    if (message.includes("max calls") || message.includes("rate limit")) {
       throw new Error("Etherscan API Logic Error: Max calls per sec rate limit reached (3/sec)");
    }
    throw new Error(`Etherscan API Logic Error: ${data.result || data.message}`);
  }
  return data.result || [];
};

export const getNormalTransactions = async (address) => {
  return await fetchEtherscan({
    module: "account",
    action: "txlist",
    address,
    startblock: 0,
    endblock: 99999999,
    page: 1,
    offset: 100,
    sort: "desc",
  });
};

export const getTokenTransactions = async (address) => {
  return await fetchEtherscan({
    module: "account",
    action: "tokentx",
    address,
    startblock: 0,
    endblock: 99999999,
    page: 1,
    offset: 100,
    sort: "desc",
  });
};

export const classifyTransaction = (tx, userAddress) => {
  if (tx.from?.toLowerCase() === userAddress?.toLowerCase()) return "SELL";
  if (tx.to?.toLowerCase() === userAddress?.toLowerCase()) return "BUY";
  return "TRANSFER";
};

/**
 * Combined and sorted transaction history for the UI
 */
export const getTransactionHistory = async (address) => {
  // Use sequential calls with a tiny delay to respect 3 calls/sec limit
  const normal = await getNormalTransactions(address);
  await sleep(400); 
  const erc20 = await getTokenTransactions(address);

  const formattedNormal = normal.map(tx => ({
    hash: tx.hash,
    from: tx.from,
    to: tx.to,
    value: parseFloat((parseInt(tx.value) / 1e18).toFixed(8)),
    tokenSymbol: "ETH",
    timestamp: parseInt(tx.timeStamp)
  }));

  const formattedERC20 = erc20.map(tx => ({
    hash: tx.hash,
    from: tx.from,
    to: tx.to,
    value: parseFloat((parseInt(tx.value) / (10 ** parseInt(tx.tokenDecimal))).toFixed(8)),
    tokenSymbol: tx.tokenSymbol,
    timestamp: parseInt(tx.timeStamp)
  }));

  const combined = [...formattedNormal, ...formattedERC20].sort((a, b) => b.timestamp - a.timestamp);
  return combined.slice(0, 50);
};

export const getRawCombinedTransactions = async (address) => {
  // Use sequential calls
  const normal = await getNormalTransactions(address);
  await sleep(400);
  const erc20 = await getTokenTransactions(address);

  const normalizedNormal = normal.map(tx => ({
    ...tx,
    tokenSymbol: "ETH",
    tokenDecimal: "18"
  }));

  return [...normalizedNormal, ...erc20].sort((a, b) => b.timeStamp - a.timeStamp);
};
