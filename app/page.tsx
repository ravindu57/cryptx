"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import Ticker from "@/components/layout/Ticker";

const NAV_LINKS = ["Market", "Prediction Engine", "Portfolio", "Alerts", "Pricing"];

// Animated number hook
function useAnimatedNumber(target: number, duration = 1500) {
    const [val, setVal] = useState(0);
    useEffect(() => {
        let start: number;
        const step = (ts: number) => {
            if (!start) start = ts;
            const progress = Math.min((ts - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setVal(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(step);
        };
        const timer = setTimeout(() => requestAnimationFrame(step), 400);
        return () => clearTimeout(timer);
    }, [target, duration]);
    return val;
}

const STATS = [
    { val: 62,  suffix: "%+",  label: "Directional Accuracy" },
    { val: 5,   suffix: "",    label: "AI Model Ensemble" },
    { val: 100, suffix: "+",   label: "Coins Tracked" },
    { val: 99,  suffix: ".9%", label: "Uptime SLA" },
];

const VALUE_CARDS = [
    {
        icon: "hub",
        iconBg: "rgba(0,229,160,0.12)",
        iconColor: "#00e5a0",
        borderColor: "rgba(0,229,160,0.15)",
        title: "Multi-Model Fusion",
        desc: "LSTM, Transformer, and XGBoost ensemble architectures delivering unprecedented accuracy across all market cycles.",
        badge: "5 Models",
        badgeClass: "badge badge-green",
    },
    {
        icon: "visibility",
        iconBg: "rgba(244,196,48,0.12)",
        iconColor: "#f4c430",
        borderColor: "rgba(244,196,48,0.15)",
        title: "Explainable AI",
        desc: "SHAP values and feature weights expose every signal's reasoning — no black boxes in your trading workflow.",
        badge: "XAI",
        badgeClass: "badge badge-gold",
    },
    {
        icon: "security",
        iconBg: "rgba(124,107,254,0.12)",
        iconColor: "#7c6bfe",
        borderColor: "rgba(124,107,254,0.15)",
        title: "Portfolio Risk Scoring",
        desc: "Real-time VaR calculations and cross-asset correlation matrices for institutional hedge management.",
        badge: "SOC 2",
        badgeClass: "badge badge-accent",
    },
    {
        icon: "bolt",
        iconBg: "rgba(77,184,255,0.12)",
        iconColor: "#4db8ff",
        borderColor: "rgba(77,184,255,0.15)",
        title: "Live Market Data",
        desc: "WebSocket-powered feeds from CoinGecko, Binance & 40 exchanges with sub-second latency across all assets.",
        badge: "Real-time",
        badgeClass: "badge badge-blue",
    },
];

const PRICING_TIERS = [
    {
        tier: "Tier 1",
        name: "Market Free",
        price: "$0",
        period: "/ mo",
        desc: "For individual traders getting started",
        features: ["Standard Market Data", "Top 10 Crypto Predictions (24h)", "Community Support", "Basic Charts"],
        cta: "Get Started",
        ctaStyle: "btn-ghost",
        highlighted: false,
        gradientBorder: false,
        popularBadge: false,
        tierColor: "var(--text-muted)",
    },
    {
        tier: "Tier 2",
        name: "Quant Pro",
        price: "$29",
        period: "/ mo",
        desc: "For active traders & quant analysts",
        features: ["All Free Features", "Top 100 Coins + All Horizons", "Full XAI Explainability Panel", "Portfolio Tracker & Risk Scoring", "Email + Push Alerts", "Backtesting Dashboard"],
        cta: "Select Plan",
        ctaStyle: "btn-primary",
        highlighted: true,
        popularBadge: true,
        tierColor: "#00e5a0",
    },
    {
        tier: "Tier 3",
        name: "Institutional",
        price: "Custom",
        period: "",
        desc: "For funds, desks & enterprise clients",
        features: ["Dedicated AI Training Nodes", "Sub-millisecond API Access", "White-label Reporting", "Custom Model Training", "Account Manager", "SOC 2 Type II"],
        cta: "Contact Sales",
        ctaStyle: "btn-outline-gold",
        highlighted: false,
        popularBadge: false,
        tierColor: "#f4c430",
    },
];

export default function LandingPage() {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener("scroll", onScroll);
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <div style={{ background: "var(--surface-base)", minHeight: "100vh", position: "relative" }}>

            {/* ====== NAVBAR ====== */}
            <nav
                className="flex justify-between items-center w-full px-8 h-14 z-50 fixed top-0 transition-all duration-300"
                style={{
                    background: scrolled ? "rgba(3,7,18,0.85)" : "rgba(3,7,18,0.6)",
                    backdropFilter: "blur(24px)",
                    WebkitBackdropFilter: "blur(24px)",
                    borderBottom: scrolled ? "1px solid rgba(255,255,255,0.07)" : "1px solid transparent",
                    boxShadow: scrolled ? "0 4px 24px rgba(0,0,0,0.3)" : "none",
                }}
            >
                <div className="flex items-center gap-2.5">
                    <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center"
                        style={{
                            background: "linear-gradient(135deg, rgba(0,229,160,0.2), rgba(124,107,254,0.2))",
                            border: "1px solid rgba(0,229,160,0.3)",
                        }}
                    >
                        <span className="material-symbols-outlined" style={{ fontSize: 16, color: "#00e5a0", fontVariationSettings: "'FILL' 1" }}>
                            psychology
                        </span>
                    </div>
                    <span className="text-sm font-bold tracking-tight" style={{ color: "#e8f0ff" }}>
                        Crypto<span style={{ color: "#00e5a0" }}>Vision</span> <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>AI</span>
                    </span>
                </div>

                <div className="hidden md:flex gap-1">
                    {NAV_LINKS.map((l) => (
                        <span
                            key={l}
                            className="px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer transition-all"
                            style={{ color: "var(--text-secondary)" }}
                            onMouseEnter={(e) => {
                                (e.target as HTMLElement).style.color = "#e8f0ff";
                                (e.target as HTMLElement).style.background = "rgba(255,255,255,0.04)";
                            }}
                            onMouseLeave={(e) => {
                                (e.target as HTMLElement).style.color = "var(--text-secondary)";
                                (e.target as HTMLElement).style.background = "transparent";
                            }}
                        >
                            {l}
                        </span>
                    ))}
                </div>

                <Link href="/dashboard">
                    <button className="btn-primary py-2 px-5 text-xs">
                        <span className="material-symbols-outlined" style={{ fontSize: 14 }}>rocket_launch</span>
                        Launch App
                    </button>
                </Link>
            </nav>

            {/* Ticker below nav */}
            <div style={{ paddingTop: "56px" }}>
                <Ticker />
            </div>

            {/* ====== HERO ====== */}
            <section
                className="relative px-8 flex flex-col lg:flex-row items-center gap-16 overflow-hidden"
                style={{ paddingTop: "96px", paddingBottom: "80px", minHeight: "88vh" }}
            >
                {/* Background orbs */}
                <div
                    className="orb"
                    style={{
                        width: 600, height: 600,
                        top: -200, left: -100,
                        background: "rgba(0,229,160,0.05)",
                        animationDuration: "10s",
                    }}
                />
                <div
                    className="orb"
                    style={{
                        width: 500, height: 500,
                        top: 100, right: -100,
                        background: "rgba(124,107,254,0.04)",
                        animationDuration: "14s",
                        animationDelay: "-4s",
                    }}
                />

                {/* Grid */}
                <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                        backgroundImage:
                            "linear-gradient(rgba(0,229,160,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(0,229,160,0.025) 1px, transparent 1px)",
                        backgroundSize: "60px 60px",
                    }}
                />
                {/* Grid fade mask */}
                <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                        background: "radial-gradient(ellipse 70% 60% at 50% 50%, transparent 20%, var(--surface-base) 100%)",
                    }}
                />

                {/* ---- Left content ---- */}
                <motion.div
                    className="flex-1 z-10 max-w-2xl"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                >
                    {/* Status badge */}
                    <motion.div
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-8"
                        style={{
                            background: "rgba(0,229,160,0.08)",
                            border: "1px solid rgba(0,229,160,0.2)",
                        }}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2, duration: 0.5 }}
                    >
                        <span className="live-dot" />
                        <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "#00e5a0" }}>
                            AI Engine Online — 42 Exchanges Monitored
                        </span>
                    </motion.div>

                    {/* Headline */}
                    <h1
                        className="font-extrabold leading-[1.08] tracking-tighter mb-6"
                        style={{ fontSize: "clamp(2.4rem, 6vw, 4.2rem)" }}
                    >
                        <span className="gradient-hero">The Future of</span>
                        <br />
                        <span className="gradient-hero">Market Intelligence</span>
                    </h1>

                    <p
                        className="text-base lg:text-lg mb-10 leading-relaxed max-w-xl"
                        style={{ color: "var(--text-secondary)" }}
                    >
                        Leverage institutional-grade AI models to decode market volatility.
                        Our sovereign architect engine delivers{" "}
                        <span style={{ color: "#00e5a0" }}>explainable, high-confidence signals</span>{" "}
                        for the digital asset landscape.
                    </p>

                    {/* CTA buttons */}
                    <div className="flex flex-wrap gap-3 mb-16">
                        <Link href="/dashboard">
                            <button className="btn-primary px-7 py-3 text-sm">
                                Get Started Free
                                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_forward</span>
                            </button>
                        </Link>
                        <button className="btn-ghost px-7 py-3 text-sm">
                            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>play_circle</span>
                            Watch Demo
                        </button>
                    </div>

                    {/* Stats */}
                    <div className="flex flex-wrap gap-8">
                        {STATS.map((s, idx) => (
                            <StatItem key={idx} stat={s} />
                        ))}
                    </div>
                </motion.div>

                {/* ---- Right card ---- */}
                <motion.div
                    className="flex-1 relative w-full max-w-lg z-10"
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.9, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                >
                    {/* Glow behind card */}
                    <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                            background: "radial-gradient(ellipse 80% 70% at 50% 50%, rgba(0,229,160,0.1), transparent 70%)",
                            filter: "blur(20px)",
                            transform: "scale(1.2)",
                        }}
                    />

                    {/* Main card */}
                    <div
                        className="glass-card rounded-2xl p-7 relative"
                        style={{ overflow: "hidden" }}
                    >
                        {/* Gradient top border */}
                        <div
                            className="absolute top-0 left-0 right-0 h-[2px]"
                            style={{ background: "linear-gradient(90deg, #00e5a0 0%, #7c6bfe 60%, transparent 100%)" }}
                        />

                        {/* Card header */}
                        <div className="flex justify-between items-start mb-7">
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="material-symbols-outlined" style={{ fontSize: 14, color: "#f4c430", fontVariationSettings: "'FILL' 1" }}>
                                        star
                                    </span>
                                    <span className="text-[9px] font-bold uppercase tracking-widest" style={{ color: "#f4c430" }}>
                                        AI Signal · Institutional Tier
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>
                                    BTC / USD Prediction
                                </h3>
                            </div>
                            <div className="badge badge-green">72.4% Confidence</div>
                        </div>

                        {/* Direction */}
                        <div className="flex items-end gap-6 mb-7">
                            <div className="flex items-center gap-2">
                                <div
                                    className="w-16 h-16 rounded-xl flex items-center justify-center"
                                    style={{ background: "rgba(0,229,160,0.1)", border: "1px solid rgba(0,229,160,0.2)" }}
                                >
                                    <span
                                        className="material-symbols-outlined"
                                        style={{ fontSize: 32, color: "#00e5a0", fontVariationSettings: "'FILL' 1, 'wght' 700" }}
                                    >
                                        trending_up
                                    </span>
                                </div>
                                <div>
                                    <div className="text-3xl font-extrabold tracking-tighter" style={{ color: "#00e5a0" }}>
                                        BULLISH
                                    </div>
                                    <div className="text-[10px] uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
                                        24h Horizon
                                    </div>
                                </div>
                            </div>
                            <div className="mb-1">
                                <div className="text-[10px] uppercase tracking-widest mb-1" style={{ color: "var(--text-muted)" }}>Target Price</div>
                                <div className="text-lg font-mono font-bold" style={{ color: "var(--text-primary)" }}>$66,840.00</div>
                            </div>
                        </div>

                        {/* SHAP bars */}
                        <div className="space-y-3">
                            <div className="flex items-center gap-2 mb-3">
                                <span className="material-symbols-outlined" style={{ color: "#f4c430", fontSize: 14 }}>psychology</span>
                                <span className="text-[9px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
                                    SHAP Feature Importance
                                </span>
                            </div>
                            {[
                                { name: "WHALE_FLOW",    pct: 85, color: "#00e5a0" },
                                { name: "FUNDING_RATE",  pct: 62, color: "#f4c430" },
                                { name: "NLP_SENTIMENT", pct: 45, color: "#7c6bfe" },
                                { name: "RSI_DIVERGE",   pct: 31, color: "#4db8ff" },
                            ].map((f) => (
                                <div key={f.name} className="flex items-center gap-3">
                                    <span className="text-[9px] font-mono w-24 flex-shrink-0" style={{ color: "var(--text-muted)" }}>
                                        {f.name}
                                    </span>
                                    <div className="progress-bar flex-1">
                                        <div
                                            className="progress-fill"
                                            style={{
                                                width: `${f.pct}%`,
                                                background: `linear-gradient(90deg, ${f.color}99, ${f.color})`,
                                            }}
                                        />
                                    </div>
                                    <span className="text-[9px] font-mono font-bold w-6 text-right" style={{ color: f.color }}>
                                        {f.pct}
                                    </span>
                                </div>
                            ))}
                        </div>

                        {/* Bottom badges */}
                        <div className="flex gap-2 mt-5 pt-5" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                            <div className="badge badge-green">Bull Regime</div>
                            <div className="badge badge-gold">Whale Accumulation</div>
                            <div className="badge badge-accent">Sentiment ↑</div>
                        </div>
                    </div>

                    {/* Floating mini card */}
                    <motion.div
                        className="glass-elevated absolute -bottom-6 -right-8 rounded-xl px-4 py-3 flex items-center gap-3"
                        style={{ minWidth: 190 }}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7, duration: 0.5 }}
                    >
                        <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                            style={{ background: "rgba(0,229,160,0.1)", border: "1px solid rgba(0,229,160,0.2)" }}
                        >
                            <span className="material-symbols-outlined" style={{ fontSize: 18, color: "#00e5a0", fontVariationSettings: "'FILL' 1" }}>
                                notifications_active
                            </span>
                        </div>
                        <div>
                            <div className="text-[10px] font-bold" style={{ color: "var(--text-primary)" }}>Alert Triggered</div>
                            <div className="text-[9px]" style={{ color: "var(--text-muted)" }}>ETH crossed $3,500</div>
                        </div>
                    </motion.div>

                    {/* Floating stats card */}
                    <motion.div
                        className="glass-elevated absolute -top-6 -left-8 rounded-xl px-4 py-3"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.9, duration: 0.5 }}
                    >
                        <div className="text-[9px] uppercase tracking-widest mb-1" style={{ color: "var(--text-muted)" }}>
                            Active Signals
                        </div>
                        <div className="text-xl font-bold font-mono" style={{ color: "#00e5a0" }}>142</div>
                    </motion.div>
                </motion.div>
            </section>

            {/* ====== VALUE PROPS ====== */}
            <section className="px-8 py-24 relative" style={{ background: "rgba(6,13,31,0.5)" }}>
                <div className="divider mb-16" />

                <motion.div
                    className="text-center mb-14"
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                >
                    <div className="badge badge-accent inline-flex mx-auto mb-4">Platform Features</div>
                    <h2
                        className="font-extrabold tracking-tighter"
                        style={{ fontSize: "clamp(1.8rem, 4vw, 2.8rem)", color: "var(--text-primary)" }}
                    >
                        Institutional-Grade Intelligence
                    </h2>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 max-w-7xl mx-auto">
                    {VALUE_CARDS.map((card, i) => (
                        <motion.div
                            key={card.title}
                            className="glass-card rounded-2xl p-6 card-hover cursor-default"
                            style={{ borderColor: card.borderColor }}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: i * 0.1 }}
                        >
                            {/* Icon */}
                            <div
                                className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                                style={{ background: card.iconBg, border: `1px solid ${card.borderColor}` }}
                            >
                                <span
                                    className="material-symbols-outlined"
                                    style={{ fontSize: 24, color: card.iconColor, fontVariationSettings: "'FILL' 1" }}
                                >
                                    {card.icon}
                                </span>
                            </div>

                            <div className={card.badgeClass + " mb-3"}>{card.badge}</div>
                            <h4 className="text-sm font-bold mb-2" style={{ color: "var(--text-primary)" }}>{card.title}</h4>
                            <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>{card.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* ====== PRICING ====== */}
            <section className="px-8 py-28 relative overflow-hidden" style={{ background: "var(--surface-deep)" }}>
                {/* Orb accent */}
                <div
                    className="orb"
                    style={{
                        width: 800, height: 400,
                        left: "50%", top: "50%",
                        transform: "translate(-50%, -50%)",
                        background: "rgba(124,107,254,0.04)",
                        animationDuration: "12s",
                    }}
                />

                <motion.div
                    className="text-center max-w-2xl mx-auto mb-16"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                >
                    <div className="badge badge-gold inline-flex mx-auto mb-4">Pricing</div>
                    <h2
                        className="font-extrabold tracking-tighter mb-4"
                        style={{ fontSize: "clamp(1.8rem, 4vw, 2.8rem)", color: "var(--text-primary)" }}
                    >
                        Choose Your Intelligence Tier
                    </h2>
                    <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                        From individual traders to institutional desks — scalable AI for every operation.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto relative">
                    {PRICING_TIERS.map((tier, i) => (
                        <motion.div
                            key={tier.name}
                            className="flex flex-col rounded-2xl relative overflow-hidden"
                            style={
                                tier.highlighted
                                    ? {
                                          background: "linear-gradient(145deg, rgba(0,229,160,0.08), rgba(13,26,52,0.9))",
                                          border: "1px solid rgba(0,229,160,0.3)",
                                          boxShadow: "0 0 60px rgba(0,229,160,0.08), 0 8px 40px rgba(0,0,0,0.4)",
                                      }
                                    : {
                                          background: "rgba(13,26,52,0.6)",
                                          backdropFilter: "blur(20px)",
                                          WebkitBackdropFilter: "blur(20px)",
                                          border: `1px solid rgba(255,255,255,0.07)`,
                                      }
                            }
                            initial={{ opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: i * 0.12 }}
                        >
                            {/* Popular badge */}
                            {tier.popularBadge && (
                                <div
                                    className="absolute top-4 right-4"
                                >
                                    <div
                                        className="text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full"
                                        style={{ background: "#00e5a0", color: "#002d1a" }}
                                    >
                                        Most Popular
                                    </div>
                                </div>
                            )}

                            {/* Top accent line */}
                            {tier.highlighted && (
                                <div
                                    className="h-[2px] w-full flex-shrink-0"
                                    style={{ background: "linear-gradient(90deg, #00e5a0, #7c6bfe)" }}
                                />
                            )}

                            <div className="p-7 flex flex-col flex-1">
                                {/* Tier label */}
                                <div
                                    className="text-[9px] font-mono font-bold uppercase tracking-widest mb-2"
                                    style={{ color: tier.tierColor }}
                                >
                                    {tier.tier}
                                </div>
                                <h3 className="text-xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>
                                    {tier.name}
                                </h3>
                                <p className="text-xs mb-5" style={{ color: "var(--text-muted)" }}>
                                    {tier.desc}
                                </p>

                                {/* Price */}
                                <div className="flex items-end gap-1 mb-7">
                                    <div
                                        className="text-4xl font-extrabold tracking-tighter"
                                        style={{ color: "var(--text-primary)" }}
                                    >
                                        {tier.price}
                                    </div>
                                    {tier.period && (
                                        <div className="text-sm mb-1" style={{ color: "var(--text-muted)" }}>
                                            {tier.period}
                                        </div>
                                    )}
                                </div>

                                {/* Features */}
                                <ul className="space-y-3 mb-8 flex-1">
                                    {tier.features.map((f) => (
                                        <li key={f} className="flex items-center gap-2.5 text-xs" style={{ color: "var(--text-secondary)" }}>
                                            <span
                                                className="material-symbols-outlined flex-shrink-0"
                                                style={{
                                                    fontSize: 16,
                                                    color: tier.highlighted ? "#00e5a0" : tier.tierColor,
                                                    fontVariationSettings: "'FILL' 1",
                                                }}
                                            >
                                                check_circle
                                            </span>
                                            {f}
                                        </li>
                                    ))}
                                </ul>

                                {/* CTA */}
                                <Link href={tier.highlighted ? "/dashboard" : "#"} className="block">
                                    <button
                                        className={`${tier.ctaStyle} w-full justify-center text-xs py-3`}
                                        style={{ borderRadius: "10px" }}
                                    >
                                        {tier.cta}
                                    </button>
                                </Link>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* ====== FOOTER ====== */}
            <footer
                className="px-8 py-12"
                style={{
                    background: "var(--surface-base)",
                    borderTop: "1px solid rgba(255,255,255,0.05)",
                }}
            >
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                        {/* Logo */}
                        <div className="flex items-center gap-2.5">
                            <div
                                className="w-6 h-6 rounded-md flex items-center justify-center"
                                style={{
                                    background: "linear-gradient(135deg, rgba(0,229,160,0.15), rgba(124,107,254,0.15))",
                                    border: "1px solid rgba(0,229,160,0.2)",
                                }}
                            >
                                <span className="material-symbols-outlined" style={{ fontSize: 14, color: "#00e5a0", fontVariationSettings: "'FILL' 1" }}>
                                    psychology
                                </span>
                            </div>
                            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                                © 2026 <strong style={{ color: "var(--text-secondary)" }}>CryptoVision AI</strong> — Institutional Intelligence
                            </span>
                        </div>

                        {/* Links */}
                        <div className="flex gap-6">
                            {["Documentation", "API Reference", "Privacy Policy", "Terms of Service"].map((l) => (
                                <span
                                    key={l}
                                    className="text-xs cursor-pointer transition-colors"
                                    style={{ color: "var(--text-muted)" }}
                                    onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "#00e5a0")}
                                    onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "var(--text-muted)")}
                                >
                                    {l}
                                </span>
                            ))}
                        </div>

                        {/* Disclaimer */}
                        <div
                            className="text-[10px] text-center"
                            style={{ color: "var(--text-faint)" }}
                        >
                            ⚠ Not financial advice
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}

// ---- Stat Item with animated counter ----
function StatItem({ stat }: { stat: typeof STATS[0] }) {
    const val = useAnimatedNumber(stat.val);
    return (
        <div className="relative">
            <div
                className="text-2xl font-bold font-mono"
                style={{ color: "#00e5a0", textShadow: "0 0 20px rgba(0,229,160,0.3)" }}
            >
                {val}{stat.suffix}
            </div>
            <div
                className="text-[10px] uppercase tracking-widest mt-1"
                style={{ color: "var(--text-muted)" }}
            >
                {stat.label}
            </div>
        </div>
    );
}
