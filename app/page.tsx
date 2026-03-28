"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import Ticker from "@/components/layout/Ticker";

export default function LandingPage() {
    return (
        <div style={{ background: "#0b1326", minHeight: "100vh" }}>
            {/* Navbar */}
            <nav
                className="flex justify-between items-center w-full px-10 h-16 z-50 fixed top-0"
                style={{ background: "#0b1326" }}
            >
                <div className="text-xl font-bold tracking-tighter" style={{ color: "#4edea3" }}>
                    CryptoVision AI
                </div>
                <div className="hidden md:flex gap-8 items-center">
                    {["Market", "Prediction Engine", "Portfolio", "Alerts", "Pricing"].map((l) => (
                        <span key={l} className="text-sm font-medium cursor-pointer transition-colors hover:text-[#4edea3]" style={{ color: "#dae2fd" }}>
                            {l}
                        </span>
                    ))}
                </div>
                <div className="flex items-center gap-3">
                    <Link href="/dashboard">
                        <button
                            className="px-4 py-2 text-sm font-bold rounded-sm transition-all hover:brightness-110"
                            style={{ background: "#4edea3", color: "#003824" }}
                        >
                            Get Started Free
                        </button>
                    </Link>
                </div>
            </nav>

            {/* Ticker */}
            <div className="pt-16">
                <Ticker />
            </div>

            {/* Hero Section */}
            <section
                className="relative px-10 py-20 lg:py-32 flex flex-col lg:flex-row items-center gap-16 overflow-hidden"
                style={{ paddingTop: "8rem" }}
            >
                {/* Glow */}
                <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                        background:
                            "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(78,222,163,0.08) 0%, transparent 60%)",
                    }}
                />
                {/* Grid overlay */}
                <div
                    className="absolute inset-0 pointer-events-none opacity-30"
                    style={{
                        backgroundImage:
                            "linear-gradient(rgba(78,222,163,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(78,222,163,0.04) 1px, transparent 1px)",
                        backgroundSize: "50px 50px",
                    }}
                />

                {/* Left */}
                <motion.div
                    className="flex-1 z-10"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7 }}
                >
                    <div
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-6 text-xs font-bold uppercase tracking-widest"
                        style={{ background: "rgba(78,222,163,0.1)", color: "#4edea3", border: "1px solid rgba(78,222,163,0.3)" }}
                    >
                        <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: "#4edea3" }} />
                        AI Engine Online — 42 Exchanges Monitored
                    </div>
                    <h1
                        className="text-5xl lg:text-7xl font-extrabold tracking-tighter mb-6 leading-tight"
                        style={{ color: "#dae2fd" }}
                    >
                        The Future of <br />
                        <span style={{ color: "#4edea3" }}>Market Intelligence</span>
                    </h1>
                    <p className="text-lg lg:text-xl max-w-2xl mb-10 leading-relaxed" style={{ color: "#c6c6cd" }}>
                        Leverage institutional-grade AI models to decode market volatility. Our sovereign architect engine provides explainable, high-confidence signals for the digital asset landscape.
                    </p>
                    <div className="flex flex-wrap gap-4">
                        <Link href="/dashboard">
                            <button
                                className="flex items-center gap-2 px-8 py-4 font-bold rounded-sm transition-all hover:brightness-110"
                                style={{ background: "#4edea3", color: "#003824" }}
                            >
                                Get Started Free
                                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>arrow_forward</span>
                            </button>
                        </Link>
                        <button
                            className="px-8 py-4 font-bold rounded-sm transition-all"
                            style={{ border: "1px solid #e9c349", color: "#e9c349" }}
                            onMouseEnter={(e) => ((e.target as HTMLElement).style.background = "rgba(233,195,73,0.1)")}
                            onMouseLeave={(e) => ((e.target as HTMLElement).style.background = "transparent")}
                        >
                            View Documentation
                        </button>
                    </div>

                    {/* Stats row */}
                    <div className="flex flex-wrap gap-8 mt-12">
                        {[
                            { val: "62%+", label: "Directional Accuracy" },
                            { val: "5", label: "AI Model Ensemble" },
                            { val: "100+", label: "Coins Tracked" },
                            { val: "99.9%", label: "Uptime SLA" },
                        ].map((s) => (
                            <div key={s.label}>
                                <div className="text-2xl font-bold font-mono" style={{ color: "#4edea3" }}>{s.val}</div>
                                <div className="text-xs uppercase tracking-widest mt-1" style={{ color: "#909097" }}>{s.label}</div>
                            </div>
                        ))}
                    </div>
                </motion.div>

                {/* Right — Preview Card */}
                <motion.div
                    className="flex-1 relative w-full max-w-xl"
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.7, delay: 0.2 }}
                >
                    <div
                        className="absolute inset-0 rounded-full pointer-events-none"
                        style={{ background: "rgba(78,222,163,0.08)", filter: "blur(80px)" }}
                    />
                    <div
                        className="relative glass-card rounded-xl p-8 ai-border"
                        style={{ border: "1px solid rgba(69,70,77,0.15)" }}
                    >
                        {/* Teaser Prediction Card */}
                        <div className="flex justify-between items-start mb-8">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span style={{ color: "#e9c349" }} className="font-mono text-xs tracking-widest uppercase">
                                        AI Signal • Institutional Tier
                                    </span>
                                </div>
                                <h3 className="text-2xl font-bold" style={{ color: "#dae2fd" }}>BTC / USD Prediction</h3>
                            </div>
                            <div
                                className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-tighter"
                                style={{ background: "rgba(78,222,163,0.1)", color: "#4edea3" }}
                            >
                                72.4% Confidence
                            </div>
                        </div>
                        <div className="flex items-end gap-6 mb-8">
                            <div className="text-6xl font-extrabold tracking-tighter flex items-center" style={{ color: "#4edea3" }}>
                                UP
                                <span className="material-symbols-outlined ml-2" style={{ fontSize: 40, fontVariationSettings: "'wght' 700" }}>
                                    trending_up
                                </span>
                            </div>
                            <div className="mb-2">
                                <div className="text-xs uppercase tracking-widest mb-1" style={{ color: "#c6c6cd" }}>Target Price (24h)</div>
                                <div className="text-xl font-mono" style={{ color: "#dae2fd" }}>$66,840.00</div>
                            </div>
                        </div>
                        {/* SHAP bars */}
                        <div className="space-y-3">
                            <div className="text-xs uppercase tracking-widest flex items-center gap-2" style={{ color: "#c6c6cd" }}>
                                <span className="material-symbols-outlined" style={{ color: "#e9c349", fontSize: 16 }}>psychology</span>
                                SHAP Feature Importance
                            </div>
                            {[
                                { name: "WHALE_FLOW", pct: 85, color: "#4edea3" },
                                { name: "FUNDING_RATE", pct: 62, color: "#e9c349" },
                                { name: "NLP_SENTIMENT", pct: 45, color: "#adc6ff" },
                            ].map((f) => (
                                <div key={f.name} className="flex items-center gap-4">
                                    <span className="text-[10px] font-mono w-28" style={{ color: "#c6c6cd" }}>{f.name}</span>
                                    <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: "#2d3449" }}>
                                        <div className="h-full rounded-full" style={{ width: `${f.pct}%`, background: f.color }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </section>

            {/* Value Props Bento */}
            <section className="px-10 py-20">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                        { icon: "hub", iconColor: "#4edea3", title: "Multi-Model Fusion", desc: "Combining LSTM, Transformer, and XGBoost architectures for unprecedented ensemble accuracy across all market cycles." },
                        { icon: "visibility", iconColor: "#e9c349", title: "Explainable AI (XAI)", desc: "No black boxes. Every signal includes SHAP values and feature weights so you understand the why behind every prediction." },
                        { icon: "security", iconColor: "#adc6ff", title: "Portfolio Risk Scoring", desc: "Real-time VaR calculations and cross-asset correlation matrices for professional hedge management." },
                        { icon: "bolt", iconColor: "#4edea3", title: "Live Market Data", desc: "WebSocket-powered price feeds from CoinGecko, Binance and top exchanges with sub-second latency." },
                    ].map((card) => (
                        <motion.div
                            key={card.title}
                            className="p-8 rounded-lg transition-all hover:bg-[#171f33]"
                            style={{ background: "#131b2e", border: "1px solid rgba(69,70,77,0.1)" }}
                            whileHover={{ y: -4 }}
                        >
                            <span className="material-symbols-outlined mb-4 text-3xl block" style={{ color: card.iconColor }}>
                                {card.icon}
                            </span>
                            <h4 className="text-lg font-bold mb-3" style={{ color: card.iconColor === "#4edea3" ? "#dae2fd" : card.iconColor }}>
                                {card.title}
                            </h4>
                            <p className="text-sm leading-relaxed" style={{ color: "#c6c6cd" }}>{card.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Pricing */}
            <section className="px-10 py-24" style={{ background: "#060e20" }}>
                <div className="text-center max-w-3xl mx-auto mb-20">
                    <h2 className="text-4xl font-extrabold tracking-tighter mb-4" style={{ color: "#dae2fd" }}>
                        Institutional Tiers
                    </h2>
                    <p style={{ color: "#c6c6cd" }}>Select the level of intelligence required for your operation.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                    {/* Free */}
                    <div className="p-8 rounded-lg flex flex-col" style={{ background: "#0b1326", border: "1px solid rgba(69,70,77,0.15)" }}>
                        <div className="mb-8">
                            <div className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "#909097" }}>Tier 1</div>
                            <h3 className="text-2xl font-bold mb-4" style={{ color: "#dae2fd" }}>Market Free</h3>
                            <div className="text-4xl font-extrabold tracking-tighter" style={{ color: "#dae2fd" }}>
                                $0 <span className="text-sm font-normal" style={{ color: "#909097" }}>/ mo</span>
                            </div>
                        </div>
                        <ul className="space-y-4 mb-10 flex-1">
                            {["Standard Market Data", "Top 10 Crypto Predictions (24h)", "Community Support", "Basic Charts"].map((f) => (
                                <li key={f} className="flex items-center gap-3 text-sm" style={{ color: "#c6c6cd" }}>
                                    <span className="material-symbols-outlined text-lg" style={{ color: "#4edea3" }}>check_circle</span>
                                    {f}
                                </li>
                            ))}
                        </ul>
                        <Link href="/dashboard">
                            <button className="w-full py-3 font-bold rounded-sm transition-all hover:bg-[#131b2e]" style={{ border: "1px solid #909097", color: "#dae2fd" }}>
                                Get Started
                            </button>
                        </Link>
                    </div>

                    {/* Pro */}
                    <div
                        className="p-8 rounded-lg flex flex-col relative"
                        style={{ background: "#222a3d", border: "2px solid #4edea3" }}
                    >
                        <div
                            className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter"
                            style={{ background: "#4edea3", color: "#003824" }}
                        >
                            Most Popular
                        </div>
                        <div className="mb-8">
                            <div className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "#4edea3" }}>Tier 2</div>
                            <h3 className="text-2xl font-bold mb-4" style={{ color: "#dae2fd" }}>Quant Pro</h3>
                            <div className="text-4xl font-extrabold tracking-tighter" style={{ color: "#dae2fd" }}>
                                $29 <span className="text-sm font-normal" style={{ color: "#909097" }}>/ mo</span>
                            </div>
                        </div>
                        <ul className="space-y-4 mb-10 flex-1">
                            {["All Free Features", "Top 100 Coins + All Horizons", "Full XAI Explainability Panel", "Portfolio Tracker & Risk Scoring", "Email + Push Alerts", "Backtesting Dashboard"].map((f) => (
                                <li key={f} className="flex items-center gap-3 text-sm" style={{ color: "#dae2fd" }}>
                                    <span className="material-symbols-outlined text-lg" style={{ color: "#4edea3" }}>check_circle</span>
                                    {f}
                                </li>
                            ))}
                        </ul>
                        <button className="w-full py-3 font-bold rounded-sm transition-all hover:brightness-110" style={{ background: "#4edea3", color: "#003824" }}>
                            Select Plan
                        </button>
                    </div>

                    {/* Elite */}
                    <div className="p-8 rounded-lg flex flex-col ai-border" style={{ background: "#0b1326", border: "1px solid rgba(69,70,77,0.15)" }}>
                        <div className="mb-8">
                            <div className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "#e9c349" }}>Tier 3</div>
                            <h3 className="text-2xl font-bold mb-4" style={{ color: "#dae2fd" }}>Institutional</h3>
                            <div className="text-4xl font-extrabold tracking-tighter" style={{ color: "#dae2fd" }}>Custom</div>
                        </div>
                        <ul className="space-y-4 mb-10 flex-1">
                            {["Dedicated AI Training Nodes", "Sub-millisecond API Access", "White-label Reporting", "Custom Model Training", "Account Manager", "SOC 2 Type II"].map((f) => (
                                <li key={f} className="flex items-center gap-3 text-sm" style={{ color: "#c6c6cd" }}>
                                    <span className="material-symbols-outlined text-lg" style={{ color: "#e9c349" }}>check_circle</span>
                                    {f}
                                </li>
                            ))}
                        </ul>
                        <button
                            className="w-full py-3 font-bold rounded-sm transition-all hover:bg-[#1a1200]"
                            style={{ border: "1px solid #e9c349", color: "#e9c349" }}
                        >
                            Contact Sales
                        </button>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer
                className="w-full flex flex-col md:flex-row justify-between items-center gap-6 py-12 px-10"
                style={{ background: "#0b1326", borderTop: "1px solid rgba(69,70,77,0.15)" }}
            >
                <div className="text-xs" style={{ color: "#c6c6cd" }}>
                    © 2026 CryptoVision AI. Institutional Intelligence Secured.
                </div>
                <div className="flex gap-8">
                    {["Documentation", "API Reference", "Privacy Policy", "Terms of Service"].map((l) => (
                        <span key={l} className="text-xs cursor-pointer hover:text-[#4edea3] transition-colors" style={{ color: "#c6c6cd" }}>
                            {l}
                        </span>
                    ))}
                </div>
                <div className="flex gap-4">
                    <span className="material-symbols-outlined cursor-pointer hover:text-white transition-all" style={{ color: "#adc6ff" }}>share</span>
                    <span className="material-symbols-outlined cursor-pointer hover:text-white transition-all" style={{ color: "#adc6ff" }}>terminal</span>
                </div>
            </footer>
        </div>
    );
}
