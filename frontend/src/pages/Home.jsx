import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import useCryptoStore from "../store/useCryptoStore";
import "./Home.css";

const Home = () => {
  const [address, setAddress] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const navigate = useNavigate();
  const { setWalletAddress, analyzeWallet, setIsPro } = useCryptoStore();

  const handleProDemo = async () => {
    const demoAddr = "0x71C7656EC7ab88b098defB751B7401B5f6d8976F";
    setWalletAddress(demoAddr);
    setIsPro(true); // Unlock all Pro auditing features for this address
    navigate("/dashboard"); // Navigate immediately for responsiveness
    await analyzeWallet(demoAddr, true);
  };

  const handleAnalyze = async () => {
    if (!address.startsWith("0x") || address.length < 42) {
      alert("Please enter a valid Ethereum address");
      return;
    }
    setWalletAddress(address);
    setIsPro(false); // Default standard analysis to Basic mode
    navigate("/dashboard"); // Navigate immediately for responsiveness
    await analyzeWallet(address);
  };

  const handleDemoSelect = async (addr) => {
    setWalletAddress(addr);
    setIsPro(false); // Public demo wallets are Non-Pro (Basic)
    navigate("/dashboard"); // Navigate immediately for responsiveness
    await analyzeWallet(addr);
  };

  // Animation variants
  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }
    })
  };

  const getCurrentFY = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    return month >= 4 ? `${year}-${(year + 1).toString().slice(-2)}` : `${year - 1}-${year.toString().slice(-2)}`;
  };
  const currentFY = getCurrentFY();

  return (
    <div className="home-container">
      {/* ─── Animated Aura ───────────────────────────── */}
      <div className="aura-container">
        <div className="aura-blob" style={{'--x': '20%', '--y': '30%'}}></div>
        <div className="aura-blob" style={{'--x': '80%', '--y': '70%', background: 'var(--brand-pink)'}}></div>
      </div>

      {/* ─── Premium Navbar ───────────────────────────── */}
      <motion.nav 
        className="navbar"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="nav-brand gradient-text" onClick={() => navigate("/")}>
          <div className="logo-gem">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L4 9L12 22L20 9L12 2Z" fill="url(#logo_grad)" stroke="white" strokeWidth="1.2" strokeLinejoin="round"/>
              <defs>
                <linearGradient id="logo_grad" x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#6366f1"/>
                  <stop offset="1" stopColor="#a855f7"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          CryptoSense
        </div>
        <div className="nav-links">
          <a href="#how-it-works">Process</a>
          <button className="nav-pricing-btn" onClick={() => navigate("/paywall")}>Pricing</button>
          <button className="btn-base btn-glass-pro" style={{ padding: '8px 24px' }} onClick={() => navigate("/paywall")}>
            Go Pro
          </button>
        </div>
      </motion.nav>

      {/* ─── Hero Section ────────────────────────────── */}
      <section className="hero">
        <div className="hero-content">
          <motion.div 
            className="hero-badge"
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            custom={1}
          >
            <span className="badge-glow"></span>
            THE DIGITAL SOVEREIGN — {new Date().getFullYear()} EDITION
          </motion.div>

          <motion.h1 
            className="hero-title display-text"
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            custom={2}
          >
            Your Portfolio, <br />
            <span className="gradient-text">Compliance Perfected.</span>
          </motion.h1>

          <motion.p 
            className="hero-subtitle"
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            custom={3}
          >
            Institutional-grade analysis for the modern Indian crypto investor. 
            Section 115BBH automated with surgical precision.
          </motion.p>

          <motion.div 
            className={`hero-input-group ${isFocused ? 'focused' : ''}`}
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            custom={4}
          >
            <div className="input-field">
              <span className="input-icon">💠</span>
              <input 
                id="hero-input"
                type="text" 
                placeholder="Paste Ethereum wallet (0x...)" 
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
              />
            </div>
            <button className="btn-base btn-primary" onClick={handleAnalyze}>
              Analyze
              <motion.span animate={{ x: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}>
                →
              </motion.span>
            </button>
          </motion.div>

          <motion.div 
            className="demo-hints"
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            custom={5}
          >
            <span className="label">Try:</span>
            <button className="demo-link" onClick={() => handleDemoSelect("0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045")}>Vitalik.eth</button>
            <button className="demo-link" onClick={() => handleDemoSelect("0xbe0eb53f46cd790cd13851d5eff43d12404d33e8")}>Binance 7</button>
            <button className="btn-base btn-glass-pro" style={{ padding: '4px 12px', fontSize: '11px' }} onClick={handleProDemo}>⚡ PRO DEMO (UNITS)</button>
          </motion.div>
        </div>

        {/* ─── Hero Visuals ───────────────────────────── */}
        <div className="hero-visuals">
          <motion.div 
            className="main-gem-box"
            animate={{ 
              rotateY: [0, 15, -15, 0],
              y: [-20, 20, -20]
            }}
            transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
          >
            <svg width="240" height="240" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L4 9L12 22L20 9L12 2Z" fill="url(#hero_grad)" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5"/>
              <defs>
                <linearGradient id="hero_grad" x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#6366f1" stopOpacity="0.8"/>
                  <stop offset="1" stopColor="#a855f7" stopOpacity="0.2"/>
                </linearGradient>
              </defs>
            </svg>
            <div className="gem-glow"></div>
          </motion.div>
        </div>
      </section>

      {/* ─── Trust Bar ──────────────────────────────── */}
      <section className="trust-bar section-fade">
        <div className="trust-content">
          <div className="trust-item">
            <span className="t-val">50,000+</span>
            <span className="t-label">Wallets Scanned</span>
          </div>
          <div className="divider"></div>
          <div className="trust-item">
            <span className="t-icon">📜</span>
            <span className="t-label">CA-Verified Rules</span>
          </div>
          <div className="divider"></div>
          <div className="trust-item">
            <span className="t-icon">🔒</span>
            <span className="t-label">Razorpay Secure</span>
          </div>
        </div>
      </section>

      {/* ─── How it Works ───────────────────────────── */}
      <section className="how-it-works" id="how-it-works">
        <div className="section-header center">
          <span className="pro-tag">THREE STEPS TO CLARITY</span>
          <h2 className="display-text">Simplified Compliance</h2>
        </div>

        <div className="process-grid">
          <motion.div className="process-card premium-card" whileHover={{ y: -10 }}>
            <div className="p-num">01</div>
            <h3>Scan</h3>
            <p>Paste any Ethereum address. Our engine deep-scans on-chain records instantly.</p>
          </motion.div>

          <motion.div className="process-card premium-card" whileHover={{ y: -10 }}>
            <div className="p-num">02</div>
            <h3>Analyze</h3>
            <div className="p-tag">COMPUTE</div>
            <p>We reconcile every ERC-20 swap against Section 115BBH rules and 1% TDS norms.</p>
          </motion.div>

          <motion.div className="process-card premium-card" whileHover={{ y: -10 }}>
            <div className="p-num">03</div>
            <h3>Report</h3>
            <h3>PDF</h3>
            <p>Export a CA-ready tax reconciliation report. Ready for ITR filing in seconds.</p>
          </motion.div>
        </div>
      </section>

      <footer className="home-footer section-fade">
        <div className="footer-top">
          <div className="f-left">
            <h2 className="gradient-text">CryptoSense</h2>
            <p>The Digital Sovereign of Crypto Compliance.</p>
          </div>
          <div className="f-right">
            <button className="btn-base btn-glass-pro" onClick={() => navigate("/paywall")}>Join the Waitlist →</button>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} CryptoSense India. Institutional-Grade On-chain Analytics.</p>
          <div className="f-links">
            <a href="#">Security</a>
            <a href="#">Privacy</a>
            <a href="#">Legal</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
