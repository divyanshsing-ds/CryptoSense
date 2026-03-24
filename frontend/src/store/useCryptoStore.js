import { create } from "zustand";
import axios from "axios";

const API = "http://localhost:5000/api";

const useCryptoStore = create((set, get) => ({
  // State
  walletAddress: localStorage.getItem("cs_wallet") || "",
  portfolio: null,
  portfolioValue: null,
  tax: null,
  isPro: localStorage.getItem("cs_pro") === "true",

  loading: {
    portfolio: false,
    value: false,
    tax: false,
    pdf: false,
  },
  errors: {
    portfolio: null,
    value: null,
    tax: null,
  },

  // Actions
  setWalletAddress: (address) => {
    localStorage.setItem("cs_wallet", address);
    set({ walletAddress: address });
  },

  setIsPro: (val) => {
    localStorage.setItem("cs_pro", val);
    set({ isPro: val });
  },

  fetchPortfolio: async (address) => {
    set((s) => ({ loading: { ...s.loading, portfolio: true }, errors: { ...s.errors, portfolio: null } }));
    try {
      const { data } = await axios.get(`${API}/portfolio/${address}`);
      set({ 
        portfolio: data.tokens || [],
        portfolioValue: {
          totalINR: data.totalINR || 0,
          totalUSD: data.totalUSD || 0,
          global: data.global || null,
        }
      });
    } catch (err) {
      set((s) => ({ errors: { ...s.errors, portfolio: err.response?.data?.error || "Failed to fetch portfolio" } }));
    } finally {
      set((s) => ({ loading: { ...s.loading, portfolio: false } }));
    }
  },

  fetchValue: async (address) => {
    set((s) => ({ loading: { ...s.loading, value: true }, errors: { ...s.errors, value: null } }));
    try {
      const { data } = await axios.get(`${API}/value/${address}`);
      set({ portfolioValue: data });
    } catch (err) {
      set((s) => ({ errors: { ...s.errors, value: err.response?.data?.error || "Failed to fetch value" } }));
    } finally {
      set((s) => ({ loading: { ...s.loading, value: false } }));
    }
  },

  fetchTax: async (address) => {
    set((s) => ({ loading: { ...s.loading, tax: true }, errors: { ...s.errors, tax: null } }));
    try {
      const { data } = await axios.get(`${API}/tax/${address}`);
      set({ tax: data });
    } catch (err) {
      set((s) => ({ errors: { ...s.errors, tax: err.response?.data?.error || "Failed to fetch tax" } }));
    } finally {
      set((s) => ({ loading: { ...s.loading, tax: false } }));
    }
  },

  downloadPDF: async (address) => {
    set((s) => ({ loading: { ...s.loading, pdf: true } }));
    try {
      const res = await axios.get(`${API}/tax/pdf/${address}`, {
        responseType: "blob",
      });
      const url = URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `cryptosense-tax-${address.slice(0, 8)}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("PDF download error:", err);
    } finally {
      set((s) => ({ loading: { ...s.loading, pdf: false } }));
    }
  },

  checkProStatus: async (address) => {
    try {
      const { data } = await axios.get(`${API}/payment/status/${address}`);
      if (data.isPro) {
        localStorage.setItem("cs_pro", "true");
        set({ isPro: true });
      } else {
        localStorage.setItem("cs_pro", "false");
        set({ isPro: false });
      }
    } catch (err) {
      console.warn("Could not sync PRO status from server.");
    }
  },

  // Analyze wallet — runs all 3 fetches
  analyzeWallet: async (address, forcePro = false) => {
    set({ 
      walletAddress: address, 
      portfolio: null, 
      portfolioValue: null, 
      tax: null,
      errors: { portfolio: null, value: null, tax: null }
    });
    
    const { fetchPortfolio, fetchValue, fetchTax, checkProStatus } = get();
    
    // Check PRO status from server unless we are forcing it (demo mode)
    if (!forcePro) {
      await checkProStatus(address);
    } else {
      set({ isPro: true });
    }
    
    await fetchPortfolio(address);
    await Promise.all([fetchValue(address), fetchTax(address)]);
  },

  reset: () => set({ portfolio: null, portfolioValue: null, tax: null, walletAddress: "" }),
}));

export default useCryptoStore;
