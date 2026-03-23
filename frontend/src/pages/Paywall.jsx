import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import useCryptoStore from "../store/useCryptoStore";
import "./Paywall.css";

const Paywall = () => {
  const [selectedPlan, setSelectedPlan] = useState("monthly");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { walletAddress, setIsPro } = useCryptoStore();

  const handlePayment = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/payment/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: selectedPlan }),
      });
      const order = await res.json();

      if (order.mock) {
        setTimeout(() => {
          setIsPro(true);
          navigate("/report");
          setLoading(false);
        }, 1200);
        return;
      }

      const options = {
        key: order.key_id,
        amount: order.amount,
        currency: order.currency,
        name: "CryptoSense Pro",
        description: `Upgrade to ${selectedPlan === "monthly" ? "Monthly" : "Yearly"} Plan`,
        order_id: order.id,
        handler: async (response) => {
          const verifyRes = await fetch("http://localhost:5000/api/payment/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...response, address: walletAddress }),
          });
          const result = await verifyRes.json();
          if (result.success) {
            setIsPro(true);
            navigate("/report");
          } else {
            alert("Payment verification failed.");
          }
        },
        theme: { color: "#818cf8" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error(err);
      alert("Payment failed.");
      setLoading(false);
    }
  };

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
  };

  // --- Features Comparison ---
  const comparisons = [
    { feat: "Real-time Portfolio Scan", free: true, pro: true },
    { feat: "Basic Asset Valuation", free: true, pro: true },
    { feat: "Deep Tax Analysis (Section 115BBH)", free: false, pro: true },
    { feat: "Capital Gains Identification", free: false, pro: true },
    { feat: "CA-Ready PDF Tax Report", free: false, pro: true },
    { feat: "Priority On-chain Support", free: false, pro: true },
    { feat: "Unlimited Report Refreshes", free: false, pro: true },
  ];

  return (
    <div className="pay-container">
      <div className="aura-container">
        <div className="aura-blob" style={{ '--x': '30%', '--y': '20%', background: 'var(--brand-violet)' }}></div>
        <div className="aura-blob" style={{ '--x': '80%', '--y': '70%', background: 'var(--brand-pink)' }}></div>
      </div>

      <motion.nav initial={{ y: -50 }} animate={{ y: 0 }} className="pay-nav">
        <Link to="/" className="back-btn-pill">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Back to Dashboard
        </Link>
      </motion.nav>

      <motion.div
        className="pay-center"
        initial="hidden"
        animate="show"
        variants={container}
      >
        <motion.header className="pay-header" variants={item}>
          <div className="pro-tag">CRYPTOSENSE PRO</div>
          <h1 className="display-text gradient-text">Unlock Financial Clarity</h1>
          <p className="hero-sub">Compliance-ready tax reports for the modern Indian investor. Instant, accurate, and CA-verified.</p>
        </motion.header>

        <div className="plans-row">
          {/* Monthly */}
          <motion.div
            variants={item}
            className={`plan-card premium-card ${selectedPlan === "monthly" ? "active" : ""}`}
            onClick={() => setSelectedPlan("monthly")}
          >
            <div className="plan-meta">STARTER</div>
            <div className="plan-name">Pro Monthly</div>
            <div className="price-bin">
              <span className="cur">₹</span>
              <span className="amt">199</span>
              <span className="period">/month</span>
            </div>
            <p className="plan-desc">Perfect for a quick tax season checkup.</p>
            <div className="plan-check">
              {selectedPlan === 'monthly' ? '● SELECTED' : '○ SELECT PLAN'}
            </div>
          </motion.div>

          {/* Yearly */}
          <motion.div
            variants={item}
            className={`plan-card premium-card featured ${selectedPlan === "yearly" ? "active" : ""}`}
            onClick={() => setSelectedPlan("yearly")}
          >
            <div className="hot-badge gold">BEST VALUE — SAVE 58%</div>
            <div className="plan-meta">PROFESSIONAL</div>
            <div className="plan-name">Pro Yearly</div>
            <div className="price-bin">
              <span className="cur">₹</span>
              <span className="amt">999</span>
              <span className="period">/year</span>
            </div>
            <p className="plan-desc">For active traders needing year-round compliance.</p>
            <div className="plan-check">
              {selectedPlan === 'yearly' ? '● SELECTED' : '○ SELECT PLAN'}
            </div>
            <div className="glow-border"></div>
          </motion.div>
        </div>

        {/* Comparison Table */}
        <motion.section className="comparison-section premium-card" variants={item}>
          <h3 className="comp-title">Why go Pro?</h3>
          <div className="comp-table">
            <div className="comp-row head">
              <div className="feat-col">Feature</div>
              <div className="tier-col">Free</div>
              <div className="tier-col pro">Pro</div>
            </div>
            {comparisons.map((c, i) => (
              <div className="comp-row" key={i}>
                <div className="feat-col">{c.feat}</div>
                <div className="tier-col">{c.free ? "✓" : "—"}</div>
                <div className="tier-col pro highlight">{c.pro ? "✓" : "—"}</div>
              </div>
            ))}
          </div>
        </motion.section>

        <motion.div variants={item} className="pay-action-box">
          <button
            className="btn-base btn-glass-pro main-pay-btn"
            onClick={handlePayment}
            disabled={loading}
          >
            {loading ? "Initializing Secure Gateway..." : `Confirm & Upgrade — ₹${selectedPlan === 'monthly' ? '199' : '999'}`}
            {!loading && <span className="arrow">→</span>}
          </button>

          <div className="trust-footer">
            <div className="trust-item">
              <span className="icon">🛡️</span>
              <div className="t-info">
                <strong>Bank-Grade Security</strong>
                <span>256-bit SSL Encryption</span>
              </div>
            </div>
            <div className="trust-item">
              <span className="icon">📜</span>
              <div className="t-info">
                <strong>CA-Verified</strong>
                <span>Legal Compliance Ready</span>
              </div>
            </div>
            <div className="trust-item">
              <span className="icon">💳</span>
              <div className="t-info">
                <strong>Instant Access</strong>
                <span>Razorpay Secured</span>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Paywall;
