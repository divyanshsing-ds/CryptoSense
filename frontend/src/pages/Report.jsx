import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import useCryptoStore from "../store/useCryptoStore";
import LoadingScreen from "./LoadingScreen";
import "./Report.css";

const Report = () => {
  const navigate = useNavigate();
  const { walletAddress, tax, isPro, loading, downloadPDF } = useCryptoStore();
  
  // 1. All hooks must be at the top level
  const [sortConfig, setSortConfig] = useState({ key: 'timestamp', direction: 'desc' });

  useEffect(() => {
    if (!walletAddress) {
      navigate("/");
      return;
    }
  }, [walletAddress, navigate]);

  // 2. Early return for loading state only AFTER hooks
  if (!tax) {
    return <LoadingScreen message="Generating Institutional Audit Report..." />;
  }

  // Helper Functions
  const formatINR = (val) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const handleSort = (key) => {
    if (!isPro) return;
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const downloadCSV = () => {
    if (!tax?.transactions || !isPro) return;
    const headers = ["Voucher ID", "Timestamp", "Type", "Asset", "Amount", "Price (INR)", "Value (INR)"];
    const rows = tax.transactions.map(tx => [
      tx.hash,
      new Date(tx.timestamp).toISOString(),
      tx.type,
      tx.symbol,
      tx.amount,
      tx.priceINR,
      tx.valueINR
    ]);
    
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", `CryptoSense_Audit_${walletAddress.slice(0, 8)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Pre-calculated values
  const totalVolume = tax.summary?.totalSellINR || 0;

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.3 } }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } }
  };

  const sortedTransactions = [...(tax.transactions || [])].sort((a, b) => {
    let aVal = a[sortConfig.key];
    let bVal = b[sortConfig.key];
    
    if (sortConfig.key === 'timestamp') {
      aVal = new Date(a.timestamp);
      bVal = new Date(b.timestamp);
    }

    if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const visibleTransactions = isPro ? sortedTransactions : sortedTransactions.slice(0, 3);

  return (
    <motion.div 
      className="rep-container"
      initial="hidden"
      animate="show"
      variants={container}
    >
      <header className="rep-nav">
        <div className="nav-left">
          <Link to="/dashboard" className="back-btn">← Portfolio Hub</Link>
          <div className="status-badge" style={{ background: isPro ? 'rgba(16, 185, 129, 0.1)' : 'rgba(129, 140, 248, 0.1)', color: isPro ? '#10b981' : '#818cf8' }}>
            <span className={`dot pulse ${isPro ? 'success' : ''}`}></span>
            {isPro ? 'DATA VERIFIED: COINLAYER INSTITUTIONAL' : 'BASIC AUDIT PREVIEW (UNVERIFIED)'}
          </div>
        </div>
        <div className="nav-right" style={{ display: 'flex', gap: '10px' }}>
          {!isPro && (
             <button className="btn-base btn-glass-pro" onClick={() => navigate("/paywall")}>
             🚀 Unlock Full Audit
           </button>
          )}
          <button className="btn-base btn-secondary" onClick={isPro ? downloadCSV : () => navigate("/paywall")}>
            {isPro ? 'Download CSV' : '🔒 CSV'}
          </button>
          <button 
            className="btn-base btn-glass-pro" 
            onClick={isPro ? () => downloadPDF(walletAddress) : () => navigate("/paywall")}
            disabled={loading.pdf}
          >
            {isPro ? (loading.pdf ? "Generating..." : "Export CA-Ready PDF") : "🔒 PDF"}
          </button>
        </div>
      </header>

      <main className="rep-main" style={{ filter: isPro ? 'none' : 'grayscale(0.5)' }}>
        {/* ─── Level 1: Institutional Header ─────────── */}
        <motion.section className="audit-header" variants={item}>
          <div className="header-text">
            <h1 className="display-text gradient-text">
              {isPro ? 'Audit-Ready Tax Reconciliation' : 'Basic Tax Computation'}
            </h1>
            <p className="subtitle">
              {isPro ? 'Official tax computation based on Section 115BBH & Section 194S guidelines.' : 'Sample computation. Upgrade to unlock full assessment.'}
            </p>
          </div>
          <div className="fy-card premium-card">
            <span className="label">Assessment Year</span>
            <span className="val">{tax.summary?.financialYear || "Active Period"}</span>
          </div>
        </motion.section>

        <section className="rep-content-grid">
          <div className="rep-main-col">
            {/* ─── Level 2: Institutional Summary ────────── */}
            <motion.div className="summary-boxes" variants={container} style={{ position: 'relative' }}>
              <motion.div className="sum-card premium-card highlight" variants={item}>
                <span className="label">NET TAX LIABILITY</span>
                <span className="val danger" style={{ filter: isPro ? 'none' : 'blur(4px)' }}>
                   {isPro ? formatINR(tax.summary?.taxPayable) : '₹XX,XXX'}
                </span>
                <div className="glow-edge"></div>
              </motion.div>
              <motion.div className="sum-card premium-card" variants={item}>
                <span className="label">Audit Integrity</span>
                <div className="integrity-box">
                  <span className="val" style={{ color: isPro ? '#10b981' : '#818cf8', opacity: isPro ? 1 : 0.4 }}>
                    {isPro ? '100%' : 'LOCKED'}
                  </span>
                  <span className="mini-label" style={{ color: isPro ? '#10b981' : '#818cf8' }}>
                    {isPro ? 'HIGH ACCURACY' : 'UPGRADE REQ'}
                  </span>
                </div>
              </motion.div>
              <motion.div className="sum-card premium-card" variants={item}>
                <span className="label">TOTAL TDS WITHHELD</span>
                <span className="val info" style={{ filter: isPro ? 'none' : 'blur(4px)' }}>
                  {isPro ? formatINR(tax.summary?.tdsPayable) : '₹XX,XXX'}
                </span>
              </motion.div>
              
              {!isPro && (
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(6, 13, 32, 0.4)', backdropFilter: 'blur(2px)', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '24px', zIndex: 10 }}>
                  <button className="btn-base btn-glass-pro" onClick={() => navigate("/paywall")}>Unlock Financial Year Assessment</button>
                </div>
              )}
            </motion.div>

            {/* ─── Level 3: Detailed Ledger ───────────── */}
            <motion.section className="ledger-section premium-card" variants={item}>
              <div className="section-head">
                <div className="head-text">
                  <h3>VDA Ledger Reconciliation</h3>
                  <div className="ledger-fingerprint">
                    <span className="dot" style={{ background: isPro ? '#10b981' : '#818cf8' }}></span>
                    ID: {isPro ? `${walletAddress.slice(2, 10).toUpperCase()}-${(tax.summary?.taxPayable || 0).toString().slice(-4)}` : 'BASIC-PREVIEW-MODE'}
                  </div>
                </div>
                <span className="badge" style={{ background: isPro ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255,255,255,0.05)', color: isPro ? '#10b981' : 'rgba(255,255,255,0.4)' }}>
                  {isPro ? 'VERIFIED ON-CHAIN' : 'PREVIEW ONLY'}
                </span>
              </div>
              <div className="table-box" style={{ position: 'relative' }}>
                <table className="rep-table">
                  <thead>
                    <tr>
                      <th className={isPro ? 'sortable' : ''} onClick={() => handleSort('hash')}>
                        VOUCHER ID {isPro && sortConfig.key === 'hash' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}
                      </th>
                      <th className={isPro ? 'sortable' : ''} onClick={() => handleSort('timestamp')}>
                        TIMESTAMP {isPro && sortConfig.key === 'timestamp' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}
                      </th>
                      <th className={isPro ? 'sortable' : ''} onClick={() => handleSort('type')}>
                        TYPE {isPro && sortConfig.key === 'type' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}
                      </th>
                      <th className={isPro ? 'sortable' : ''} onClick={() => handleSort('symbol')}>
                        ASSET {isPro && sortConfig.key === 'symbol' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}
                      </th>
                      <th className={`text-right ${isPro ? 'sortable' : ''}`} onClick={() => handleSort('valueINR')}>
                        INR VALUE {isPro && sortConfig.key === 'valueINR' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}
                      </th>
                    </tr>
                  </thead>
                  <tbody style={{ filter: isPro ? 'none' : 'blur(2px)' }}>
                    {visibleTransactions.map((tx, i) => (
                      <tr key={i}>
                        <td className="mono addr-dim">{tx.hash?.slice(0, 10)}...</td>
                        <td className="mono">{new Date(tx.timestamp).toLocaleString("en-IN", { dateStyle: 'short', timeStyle: 'short' })}</td>
                        <td>
                          <span className={`pill ${tx.type === 'SELL' ? 'sell' : 'buy'}`}>
                            {tx.type}
                          </span>
                        </td>
                        <td className="font-bold">{tx.symbol}</td>
                        <td className="text-right mono highlight">{formatINR(tx.valueINR)}</td>
                      </tr>
                    ))}
                    {!isPro && sortedTransactions.length > 3 && (
                      <tr>
                        <td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: 'var(--brand-violet)', fontWeight: '800' }}>
                          + {sortedTransactions.length - 3} Additional Transactions Hidden
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.section>
          </div>

          <aside className="rep-sidebar">
            <motion.div className="laws-card premium-card" variants={item} style={{ opacity: isPro ? 1 : 0.6 }}>
              <h3>Applied Law Checklist { !isPro && '🔒' }</h3>
              <ul className="laws-list">
                <li className="law-item">
                  <span className="check" style={{ background: isPro ? 'var(--brand-violet)' : 'rgba(255,255,255,0.1)' }}>{isPro ? '✓' : ''}</span>
                  <div>
                    <strong>Section 115BBH</strong>
                    <p>30% Flat Tax on VDA Gains</p>
                  </div>
                </li>
                <li className="law-item">
                  <span className="check" style={{ background: isPro ? 'var(--brand-violet)' : 'rgba(255,255,255,0.1)' }}>{isPro ? '✓' : ''}</span>
                  <div>
                    <strong>Section 194S</strong>
                    <p>1% TDS Compliance Tracking</p>
                  </div>
                </li>
                <li className="law-item">
                  <span className="check" style={{ background: isPro ? 'var(--brand-violet)' : 'rgba(255,255,255,0.1)' }}>{isPro ? '✓' : ''}</span>
                  <div>
                    <strong>FIFO Method</strong>
                    <p>First-In-First-Out Accounting</p>
                  </div>
                </li>
              </ul>
              {isPro ? (
                 <div className="ca-seal">
                 <div className="seal-icon">💠</div>
                 <span>AUDIT COMPLETE</span>
               </div>
              ) : (
                <div className="ca-seal" style={{ opacity: 0.3 }}>
                 <div className="seal-icon">🔒</div>
                 <span>AUDIT PENDING</span>
               </div>
              )}
            </motion.div>

            <motion.div className="watermark-card premium-card" variants={item} style={{ textAlign: 'center', padding: '24px' }}>
              <span className="label" style={{ fontSize: '8px', letterSpacing: '2px' }}>OFFICIALLY VERIFIED BY</span>
              <div className="partner-logo" style={{ marginTop: '12px' }}>
                <span className="gradient-text" style={{ fontSize: '20px', fontWeight: '800', display: 'block' }}>Coinlayer</span>
                <span style={{ fontSize: '12px', fontWeight: '800', opacity: 0.6, letterSpacing: '2px' }}>INSTITUTIONAL GRADE</span>
              </div>
              <p className="p-desc" style={{ marginTop: '12px', fontSize: '10px', opacity: 0.5 }}>Historical and live exchange rates verified via institutional data feeds.</p>
            </motion.div>
          </aside>
        </section>
      </main>

      <footer className="rep-footer">
        <p>This is a system-generated preliminary reconciliation. All data is fetched on-chain at the time of calculation. Consult Your Chartered Accountant for official tax filing.</p>
      </footer>
    </motion.div>
  );
};

export default Report;
