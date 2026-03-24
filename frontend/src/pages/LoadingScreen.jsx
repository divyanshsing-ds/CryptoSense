import { motion } from "framer-motion";

/**
 * CryptoSense Premium Loading Screen
 * Design: "Aura Terminal" — Bloomberg Terminal meets Web3
 * Inspired by Stitch MCP generation: institutional glassmorphism,
 * floating gem, skeleton cards, indeterminate progress bar.
 */

const shimmer = {
  animate: { backgroundPosition: ["200% 0", "-200% 0"] },
  transition: { repeat: Infinity, duration: 1.8, ease: "linear" }
};

const SkeletonCard = ({ label, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.5 }}
    style={{
      background: "rgba(255,255,255,0.03)",
      backdropFilter: "blur(24px)",
      border: "1px solid rgba(255,255,255,0.07)",
      borderRadius: "20px",
      padding: "28px 24px",
      flex: 1,
      minWidth: 0,
    }}
  >
    {/* Card header */}
    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
      <motion.div
        animate={shimmer.animate}
        transition={shimmer.transition}
        style={{
          width: "32px", height: "32px", borderRadius: "8px",
          background: "linear-gradient(90deg, rgba(99,102,241,0.15) 0%, rgba(168,85,247,0.35) 50%, rgba(99,102,241,0.15) 100%)",
          backgroundSize: "200% 100%",
        }}
      />
      <div>
        <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.35)", fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", marginBottom: "4px" }}>{label}</div>
        <motion.div
          animate={shimmer.animate}
          transition={shimmer.transition}
          style={{
            width: "80px", height: "8px", borderRadius: "4px",
            background: "linear-gradient(90deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0.05) 100%)",
            backgroundSize: "200% 100%",
          }}
        />
      </div>
    </div>
    {/* Value shimmer */}
    <motion.div
      animate={shimmer.animate}
      transition={{ ...shimmer.transition, duration: 2.2 }}
      style={{
        width: "60%", height: "28px", borderRadius: "6px", marginBottom: "12px",
        background: "linear-gradient(90deg, rgba(99,102,241,0.1) 0%, rgba(168,85,247,0.25) 50%, rgba(99,102,241,0.1) 100%)",
        backgroundSize: "200% 100%",
      }}
    />
    {/* Sub-line shimmer pills */}
    <div style={{ display: "flex", gap: "8px" }}>
      {[50, 70].map((w, i) => (
        <motion.div
          key={i}
          animate={shimmer.animate}
          transition={{ ...shimmer.transition, duration: 2 + i * 0.3 }}
          style={{
            width: `${w}px`, height: "8px", borderRadius: "20px",
            background: "linear-gradient(90deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0.04) 100%)",
            backgroundSize: "200% 100%",
          }}
        />
      ))}
    </div>
  </motion.div>
);

const LoadingScreen = ({ message = "Scanning On-Chain Intelligence..." }) => {
  return (
    <div style={{
      minHeight: "100vh",
      background: "#0b1326",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
      overflow: "hidden",
      fontFamily: "'Inter', sans-serif",
    }}>

      {/* ─── Top Indeterminate Progress Bar ─── */}
      <div style={{ position: "fixed", top: 0, left: 0, right: 0, height: "3px", background: "rgba(99,102,241,0.1)", zIndex: 100 }}>
        <motion.div
          animate={{ x: ["-100%", "100%"] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
          style={{
            position: "absolute",
            top: 0, left: 0,
            width: "60%", height: "100%",
            background: "linear-gradient(90deg, transparent, #6366f1, #a855f7, transparent)",
            borderRadius: "2px",
          }}
        />
      </div>

      {/* ─── Background Aura Blobs ─── */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
          style={{ position: "absolute", top: "10%", left: "15%", width: "500px", height: "500px", borderRadius: "50%", background: "radial-gradient(circle, rgba(99,102,241,0.18) 0%, transparent 70%)", filter: "blur(60px)" }}
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ repeat: Infinity, duration: 8, ease: "easeInOut", delay: 1 }}
          style={{ position: "absolute", bottom: "10%", right: "15%", width: "450px", height: "450px", borderRadius: "50%", background: "radial-gradient(circle, rgba(168,85,247,0.18) 0%, transparent 70%)", filter: "blur(60px)" }}
        />
      </div>

      {/* ─── Background Grid Lines ─── */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        backgroundImage: "linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)",
        backgroundSize: "60px 60px",
      }} />

      {/* ─── Main Content ─── */}
      <div style={{ position: "relative", zIndex: 10, display: "flex", flexDirection: "column", alignItems: "center", gap: "0", width: "100%", maxWidth: "760px", padding: "0 24px" }}>

        {/* Floating Gem Logo */}
        <motion.div
          animate={{ y: [-12, 12, -12], rotateZ: [-2, 2, -2] }}
          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
          style={{ marginBottom: "24px" }}
        >
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
          >
            <svg width="88" height="88" viewBox="0 0 24 24" fill="none">
              <defs>
                <linearGradient id="gemGrad" x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#6366f1" />
                  <stop offset="0.5" stopColor="#a855f7" />
                  <stop offset="1" stopColor="#ec4899" />
                </linearGradient>
                <filter id="gemGlow">
                  <feGaussianBlur stdDeviation="1.5" result="blur" />
                  <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              </defs>
              <path d="M12 2L4 9L12 22L20 9L12 2Z" fill="url(#gemGrad)" filter="url(#gemGlow)" stroke="rgba(255,255,255,0.15)" strokeWidth="0.5" strokeLinejoin="round"/>
              <path d="M4 9L12 13L20 9" stroke="rgba(255,255,255,0.2)" strokeWidth="0.4"/>
            </svg>
          </motion.div>
          {/* Gem glow ring */}
          <motion.div
            animate={{ opacity: [0.4, 0.8, 0.4], scale: [0.9, 1.1, 0.9] }}
            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            style={{
              position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)",
              width: "120px", height: "120px", borderRadius: "50%",
              background: "radial-gradient(circle, rgba(99,102,241,0.25), transparent 70%)",
              filter: "blur(12px)",
              pointerEvents: "none",
            }}
          />
        </motion.div>

        {/* Wordmark */}
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          style={{
            fontSize: "32px",
            fontWeight: 800,
            fontFamily: "'Manrope', 'Inter', sans-serif",
            background: "linear-gradient(135deg, #c0c1ff, #a855f7, #ec4899)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            letterSpacing: "-0.5px",
            margin: "0 0 8px 0",
          }}
        >
          CryptoSense
        </motion.h1>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          style={{ color: "rgba(218,226,253,0.4)", fontSize: "13px", fontWeight: 500, letterSpacing: "0.5px", margin: "0 0 48px 0" }}
        >
          {message}
        </motion.p>

        {/* ─── Skeleton Cards Row ─── */}
        <div style={{ display: "flex", gap: "16px", width: "100%", marginBottom: "48px" }}>
          <SkeletonCard label="Portfolio" delay={0.3} />
          <SkeletonCard label="Tax Engine" delay={0.45} />
          <SkeletonCard label="Report" delay={0.6} />
        </div>

        {/* Status pills row */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          style={{ display: "flex", gap: "12px", alignItems: "center" }}
        >
          {[
            { dot: "#10b981", label: "ALCHEMY CONNECTED" },
            { dot: "#6366f1", label: "ETHERSCAN V2" },
            { dot: "#a855f7", label: "INDIA TAX ENGINE" },
          ].map(({ dot, label }) => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <motion.div
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                style={{ width: "5px", height: "5px", borderRadius: "50%", background: dot }}
              />
              <span style={{ fontSize: "9px", fontWeight: 700, color: "rgba(255,255,255,0.25)", letterSpacing: "1.5px", fontFamily: "'Space Grotesk', monospace" }}>{label}</span>
            </div>
          ))}
        </motion.div>

        {/* Footer trust line */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          style={{
            position: "fixed", bottom: "28px",
            fontSize: "10px", color: "rgba(255,255,255,0.18)",
            letterSpacing: "0.5px", fontWeight: 500,
          }}
        >
          Secured by Alchemy · Etherscan Verified · India Tax Engine
        </motion.p>
      </div>
    </div>
  );
};

export default LoadingScreen;
