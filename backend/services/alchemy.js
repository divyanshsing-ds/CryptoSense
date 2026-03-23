/**
 * Helper to build headers and URL for Alchemy
 */
const getAlchemyUrl = () => {
    const key = process.env.ALCHEMY_API_KEY?.trim();
    if (!key || key === "your_alchemy_key") {
      console.warn("⚠️  Alchemy: No valid API key found. API calls will fail.");
      return `https://eth-mainnet.g.alchemy.com/v2/demo`;
    }
    return `https://eth-mainnet.g.alchemy.com/v2/${key}`;
  };
  
  /**
   * Fetch token metadata from Alchemy
   * Requirements: Use async/await, handle errors properly
   */
  export const getTokenMetadata = async (contractAddress) => {
    try {
      const resp = await fetch(getAlchemyUrl(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          method: "alchemy_getTokenMetadata",
          params: [contractAddress],
          id: 1,
        }),
      });
  
      if (!resp.ok) {
        const text = await resp.text();
        throw new Error(`Alchemy API Error: HTTP ${resp.status} - ${text}`);
      }
  
      const data = await resp.json();
      return data.result || null;
    } catch (err) {
      console.error(`Token metadata fetch failed [${contractAddress}]:`, err.message);
      return null;
    }
  };
  
  /**
   * Fetch all ERC-20 token balances for a wallet
   * Requirements: Filter zero balances
   */
  export const getTokenBalances = async (address) => {
    try {
      const resp = await fetch(getAlchemyUrl(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          method: "alchemy_getTokenBalances",
          params: [address],
          id: 1,
        }),
      });
  
      if (!resp.ok) {
        const text = await resp.text();
        throw new Error(`Alchemy API Error: HTTP ${resp.status} - ${text}`);
      }
  
      let data;
      try {
        data = await resp.json();
      } catch (jsonErr) {
        throw new Error("Alchemy returned invalid JSON");
      }
  
      if (data.error) throw new Error(data.error.message);
  
      const raw = data.result?.tokenBalances || [];
      // Requirement: Filter zero balances (remove various formats of zero hex)
      return raw.filter((t) => {
        const bal = t.tokenBalance;
        return bal && bal !== "0x" && bal !== "0x0" && !/^0x0+$/.test(bal);
      });
    } catch (err) {
      console.error(`Token balances fetch failed [${address}]:`, err.message);
      throw err;
    }
  };
  
  /**
   * Requirements: 
   * - Convert hex balances using BigInt (no parseInt)
   * - Convert raw balance to human-readable using decimals
   * - Return only top 10 tokens
   * - Output format: { symbol, name, balance }
   */
  export const getEnrichedTokens = async (address) => {
    const rawTokens = await getTokenBalances(address);
  
    const tokens = await Promise.all(
      rawTokens.slice(0, 10).map(async (token) => {
        const meta = await getTokenMetadata(token.contractAddress);
        const decimals = meta?.decimals ?? 18;
        const symbol = meta?.symbol ?? "UNKNOWN";
        const name = meta?.name ?? "Unknown Token";
  
        // REQUIREMENT: Use BigInt only — avoid parseInt for hex
        const balanceBigInt = BigInt(token.tokenBalance);
        const divisor = BigInt(10) ** BigInt(decimals);
        
        // Human-readable conversion
        const whole = balanceBigInt / divisor;
        const remainder = balanceBigInt % divisor;
        const fraction = Number(remainder) / (10 ** decimals);
        const balance = Number(whole) + fraction;
  
        return {
          symbol,
          name,
          balance: parseFloat(balance.toFixed(8)) // Precision for display
        };
      })
    );
  
    // Second filtering pass in case metadata fetch reveals zero-balance edge cases
    return tokens.filter((t) => t.balance > 0);
  };
