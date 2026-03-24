import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import useCryptoStore from "../store/useCryptoStore";
import LoadingScreen from "./LoadingScreen";
import "./Dashboard.css";

const Dashboard = () => {
  const navigate = useNavigate();
  const { 
    walletAddress, 
    portfolio, 
    portfolioValue, 
    tax, 
    loading, 
    errors,
    isPro,
    fetchPortfolio,
    fetchValue,
    fetchTax
  } = useCryptoStore();

  useEffect(() => {
    if (!walletAddress) {
      navigate("/");
      return;
    }
    if (!portfolio) fetchPortfolio(walletAddress);
    if (!portfolioValue) fetchValue(walletAddress);
    // Always fetch tax if not already loaded (covers page refreshes)
    if (!tax && !loading.tax) fetchTax(walletAddress);
  }, [walletAddress]);

  const formatINR = (val) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  // --- Animation Variants ---
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.2
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { 
      opacity: 1, 
      y: 0, 
      transition: { type: "spring", stiffness: 100, damping: 15 } 
    }
  };

  const pulse = {
    initial: { scale: 1 },
    hover: { 
      scale: 1.02,
      boxShadow: "0 0 30px rgba(129, 140, 248, 0.3)",
      transition: { duration: 0.3, ease: "easeOut" }
    }
  };

  // --- Animated Number Component ---
  const AnimatedNumber = ({ value, formatter }) => {
    const [displayValue, setDisplayValue] = useState(0);
    
    useEffect(() => {
      let start = displayValue;
      const end = value || 0;
      if (start === end) return;
      
      const duration = 1200; // ms
      let startTime = null;

      const animate = (currentTime) => {
        if (!startTime) startTime = currentTime;
        const progress = Math.min((currentTime - startTime) / duration, 1);
        const current = Math.floor(progress * (end - start) + start);
        setDisplayValue(current);
        if (progress < 1) requestAnimationFrame(animate);
      };

      requestAnimationFrame(animate);
    }, [value]);

    return <span>{formatter ? formatter(displayValue) : displayValue.toLocaleString()}</span>;
  };

  if (loading.portfolio && !portfolio) {
    return <LoadingScreen message="Decoding Blockchain Data..." />;
  }

  if (errors.portfolio) {
    return (
      <div className="dash-error-view">
        <div className="error-icon">⚠️</div>
        <h3>Analysis Blocked</h3>
        <p>{errors.portfolio}</p>
        <button className="btn-base btn-primary" onClick={() => navigate("/")}>Try Again</button>
      </div>
    );
  }

  return (
    <motion.div 
      className="dash-container"
      initial="hidden"
      animate="show"
      variants={container}
    >
      <header className="dash-nav">
        <div className="dash-logo gradient-text" onClick={() => navigate("/")}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L4 9L12 22L20 9L12 2Z" fill="url(#dash_grad)" stroke="white" strokeWidth="1"/>
            <defs>
              <linearGradient id="dash_grad" x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse">
                <stop stopColor="#6366f1"/>
                <stop offset="1" stopColor="#a855f7"/>
              </linearGradient>
            </defs>
          </svg>
          CryptoSense
        </div>
        <div className="nav-actions">
          {!isPro && (
            <button className="btn-base btn-glass-pro" style={{ padding: '8px 20px', fontSize: '13px' }} onClick={() => navigate("/paywall")}>
              🚀 Upgrade to Pro
            </button>
          )}
          <div className="user-pill premium-card">
            <span className="dot pulse" style={{ background: isPro ? '#10b981' : '#818cf8' }}></span>
            <span className="addr mono">{walletAddress?.slice(0, 6)}...{walletAddress?.slice(-4)}</span>
            <span style={{ fontSize: '9px', marginLeft: '6px', opacity: 0.6 }}>{isPro ? 'PRO' : 'BASIC'}</span>
          </div>
          <button className="btn-base btn-secondary" style={{ padding: '8px 16px', fontSize: '13px' }} onClick={() => navigate("/")}>
            ← Reset
          </button>
        </div>
      </header>

      <main className="dash-main">
        {/* ─── Level 1: Key Metrics ─────────────────────── */}
        <motion.div className="stats-grid" variants={container}>
          <motion.div className="stat-card main premium-card" variants={item} whileHover="hover" initial="initial">
            <span className="label">PORTFOLIO NET WORTH</span>
            <div className="val-group">
              <h2 className="val gradient-text">
                {portfolioValue ? <AnimatedNumber value={portfolioValue.totalINR} formatter={formatINR} /> : "Calculating..."}
              </h2>
              <span className="sub mono">
                {portfolioValue ? `$${portfolioValue.totalUSD?.toLocaleString()}` : "Fetching global data..."}
              </span>
            </div>
            <div className="glow-top"></div>
          </motion.div>

          <motion.div className="stat-card secondary premium-card" variants={item} whileHover="hover" initial="initial">
            <span className="label">ACTIVE ASSETS</span>
            <div className="val-group">
              <h2 className="val">{portfolio?.length || 0} Tokens</h2>
              <span className="sub">Ethereum Mainnet</span>
            </div>
          </motion.div>

          <motion.div className="stat-card secondary premium-card" variants={item} whileHover="hover" initial="initial" 
            style={{ border: !isPro ? '1px dashed rgba(129, 140, 248, 0.2)' : '' }}>
            <span className="label">VDA TAX LIABILITY (FIFO)</span>
            <div className="val-group">
              {!isPro ? (
                <>
                  <h2 className="val" style={{ opacity: 0.4 }}>LOCKED 🔒</h2>
                  <span className="sub">Upgrade for Sec 115BBH Audit</span>
                </>
              ) : loading.tax ? (
                <>
                  <h2 className="val" style={{ opacity: 0.5, fontSize: '18px' }}>Calculating...</h2>
                  <span className="sub">Fetching FIFO audit data</span>
                </>
              ) : (
                <>
                  <h2 className="val highlight-red">
                    <AnimatedNumber value={tax?.summary?.taxPayable || 0} formatter={formatINR} />
                  </h2>
                  <span className="sub success">
                    Gains: {formatINR(tax?.summary?.totalProfit || 0)}
                  </span>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>

        {/* ─── Level 2: Primary Content & Sidebar ────────── */}
        <div className="dash-content-grid">
          {/* Main Content: Token Table */}
          <motion.section className="table-section premium-card" variants={item}>
            <div className="section-head">
              <h3>ERC-20 Holdings</h3>
              <div className="badge-live">LIVE ANALYTICS</div>
            </div>
            <div className="scroll-box">
              <table className="dash-table">
                <thead>
                  <tr>
                    <th>ASSET</th>
                    <th>BALANCE</th>
                    <th className="text-right">PRICE (INR)</th>
                    <th className="text-right">TREND (24h)</th>
                    <th className="text-right">VALUE (INR)</th>
                  </tr>
                </thead>
                <motion.tbody variants={container}>
                  {(portfolioValue?.tokens || portfolio)?.map((token, index) => (
                    <motion.tr key={index} variants={item}>
                      <td>
                        <div className="token-info">
                          <div className="token-icon-mini">{token.symbol?.slice(0, 1)}</div>
                          <div>
                            <div className="token-name">{token.name || token.symbol}</div>
                            <div className="token-symbol mono">{token.symbol}</div>
                          </div>
                        </div>
                      </td>
                      <td className="mono">{token.balance?.toLocaleString() || "0"}</td>
                      <td className="text-right mono">
                        {token.priceINR !== undefined ? formatINR(token.priceINR) : "Fetching..."}
                      </td>
                      <td className="text-right">
                        <div style={{ filter: isPro ? 'none' : 'blur(4px)', opacity: isPro ? 1 : 0.3 }}>
                          <svg width="60" height="20" viewBox="0 0 60 20" className="sparkline">
                            <path 
                              d={`M0 10 Q 15 ${10 + Math.random()*8} 30 10 T 60 10`} 
                              fill="none" 
                              stroke={token.valueINR > 5000 ? "#10b981" : "#818cf8"} 
                              strokeWidth="1.5"
                            />
                          </svg>
                        </div>
                      </td>
                      <td className="text-right font-bold mono highlight">
                        {token.valueINR !== undefined ? formatINR(token.valueINR) : "..."}
                      </td>
                    </motion.tr>
                  ))}
                </motion.tbody>
              </table>
            </div>
          </motion.section>

          {/* Right Sidebar: Quick Actions & Allocation */}
          <motion.aside className="dash-sidebar" variants={item}>
            <div className="sidebar-block premium-card">
              <span className="label">QUICK ACTIONS</span>
              <div className="action-stack">
                <button className="btn-base btn-glass-pro w-full" onClick={() => navigate(isPro ? "/report" : "/paywall")}>
                  {isPro ? "📄 View Audit Report" : "🔒 Export Tax PDF"}
                </button>
                <button className="btn-base btn-secondary w-full" onClick={() => navigate("/")}>🆕 Add Wallet</button>
              </div>
            </div>

            <div className="sidebar-block premium-card" style={{ opacity: isPro ? 1 : 0.6 }}>
              <span className="label">COMPLIANCE METADATA { !isPro && '🔒' }</span>
              <div className="meta-list">
                <div className="meta-item">
                  <span className="m-label">Jurisdiction</span>
                  <span className="m-val">India (ITR)</span>
                </div>
                <div className="meta-item">
                  <span className="m-label">Status</span>
                  <span className="m-val success">{isPro ? 'Verified' : 'Basic Scan'}</span>
                </div>
              </div>
            </div>

            <div className="sidebar-block premium-card allocation-card" style={{ position: 'relative', overflow: 'hidden' }}>
              <span className="label">ASSET ALLOCATION { !isPro && '🔒' }</span>
              <div className="donut-box" style={{ filter: isPro ? 'none' : 'blur(8px)', opacity: isPro ? 1 : 0.2 }}>
                <svg width="100" height="100" viewBox="0 0 42 42" className="donut">
                  <circle cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="4"></circle>
                  <circle cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="var(--brand-violet)" strokeWidth="4" strokeDasharray="65 35" strokeDashoffset="25"></circle>
                </svg>
                <div className="donut-center">
                  <span className="d-perc">65%</span>
                </div>
              </div>
              {!isPro && (
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(6, 13, 32, 0.4)' }}>
                  <button className="btn-base btn-glass-pro" style={{ fontSize: '10px' }} onClick={() => navigate("/paywall")}>Unlock Pro</button>
                </div>
              )}
              {isPro && (
                <div className="legend">
                  <div className="l-item"><span className="dot violet"></span> Main</div>
                  <div className="l-item"><span className="dot dim"></span> Others</div>
                </div>
              )}
            </div>
            {/* Global Currency Widget */}
            {portfolioValue?.global?.conversions && (
              <div className="sidebar-block premium-card">
                <span className="label">GLOBAL EQUIVALENT</span>
                <div className="meta-list" style={{ marginTop: '12px' }}>
                  {[
                    { code: 'USD', flag: '🇺🇸', symbol: '$'  },
                    { code: 'EUR', flag: '🇪🇺', symbol: '€'  },
                    { code: 'GBP', flag: '🇬🇧', symbol: '£'  },
                    { code: 'AED', flag: '🇦🇪', symbol: 'د.إ' },
                    { code: 'JPY', flag: '🇯🇵', symbol: '¥'  },
                  ].map(({ code, flag, symbol }) => (
                    <div className="meta-item" key={code}>
                      <span className="m-label">{flag} {code}</span>
                      <span className="m-val mono">
                        {symbol}{portfolioValue.global.conversions[code]?.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      </main>
    </motion.div>
  );
};

export default Dashboard;
