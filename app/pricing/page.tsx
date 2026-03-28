"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Ticker from "@/components/layout/Ticker";
import { useState } from "react";

const TIERS = [
    {
        id: "free",
        tier: "Tier 1",
        name: "Market Free",
        price: "$0",
        period: "/ mo",
        color: "#909097",
        borderColor: "rgba(69,70,77,0.3)",
        bg: "#0b1326",
        highlight: false,
        cta: "Get Started Free",
        ctaVariant: "outline",
        features: [
            { label: "Standard Market Data", included: true },
            { label: "Top 10 Crypto Predictions (24h)", included: true },
            { label: "Basic Candlestick Charts", included: true },
            { label: "Community Support", included: true },
            { label: "Full XAI Explainability Panel", included: false },
            { label: "100+ Coins Coverage", included: false },
            { label: "Multi-horizon Forecasts (1h–30d)", included: false },
            { label: "Portfolio Tracker & Risk Scoring", included: false },
            { label: "Email + Push Alerts", included: false },
            { label: "Backtesting Dashboard", included: false },
            { label: "Custom Alert Rules", included: false },
            { label: "API Access", included: false },
        ],
    },
    {
        id: "pro",
        tier: "Tier 2",
        name: "Quant Pro",
        price: "$29",
        period: "/ mo",
        color: "#4edea3",
        borderColor: "#4edea3",
        bg: "#131b2e",
        highlight: true,
        cta: "Start Free Trial",
        ctaVariant: "primary",
        badge: "Most Popular",
        features: [
            { label: "Standard Market Data", included: true },
            { label: "Top 10 Crypto Predictions (24h)", included: true },
            { label: "Advanced Candlestick Charts", included: true },
            { label: "Priority Support", included: true },
            { label: "Full XAI Explainability Panel", included: true },
            { label: "100+ Coins Coverage", included: true },
            { label: "Multi-horizon Forecasts (1h–30d)", included: true },
            { label: "Portfolio Tracker & Risk Scoring", included: true },
            { label: "Email + Push Alerts", included: true },
            { label: "Backtesting Dashboard", included: true },
            { label: "Custom Alert Rules", included: true },
            { label: "REST API Access (5k req/day)", included: true },
        ],
    },
    {
        id: "institutional",
        tier: "Tier 3",
        name: "Institutional",
        price: "Custom",
        period: "",
        color: "#e9c349",
        borderColor: "rgba(233,195,73,0.4)",
        bg: "#0b1326",
        highlight: false,
        cta: "Contact Sales",
        ctaVariant: "gold",
        features: [
            { label: "Standard Market Data", included: true },
            { label: "Top 10 Crypto Predictions (24h)", included: true },
            { label: "High-Frequency Chart Data", included: true },
            { label: "Dedicated Account Manager", included: true },
            { label: "Full XAI Explainability Panel", included: true },
            { label: "Unlimited Coins Coverage", included: true },
            { label: "Multi-horizon Forecasts (1h–30d)", included: true },
            { label: "Portfolio Tracker & Risk Scoring", included: true },
            { label: "Custom Webhook Alerts", included: true },
            { label: "Backtesting + Walk-Forward Lab", included: true },
            { label: "Custom Model Training", included: true },
            { label: "Dedicated API (unlimited + sub-ms)", included: true },
        ],
    },
];

const FAQS = [
    {
        q: "How accurate are the AI predictions?",
        a: "Our ensemble model has achieved 62–68% directional accuracy in walk-forward backtests across major assets. Accuracy varies by asset volatility and market regime. All predictions come with confidence scores and SHAP feature explanations so you understand the basis of each signal.",
    },
    {
        q: "What data sources power the predictions?",
        a: "We aggregate OHLCV data from 42 exchanges via CoinGecko and Binance APIs, on-chain wallet flows, funding rates, social sentiment indices (Twitter/Reddit NLP), and macroeconomic indicators. The ensemble weights these inputs dynamically based on market regime.",
    },
    {
        q: "Can I cancel my subscription at any time?",
        a: "Yes. Quant Pro is month-to-month with no lock-in. You can cancel from your account settings at any time and retain access until the end of your billing period. Institutional contracts are governed by a separate SLA agreement.",
    },
    {
        q: "Is there a free trial for Quant Pro?",
        a: "Yes — we offer a 14-day free trial of the Quant Pro tier with no credit card required. Full access to all features including XAI panels, portfolio tracker, and 100+ coin predictions.",
    },
    {
        q: "Do you offer a REST API?",
        a: "Quant Pro subscribers get REST API access at 5,000 requests/day. Institutional clients receive dedicated API nodes with unlimited throughput and sub-millisecond latency SLAs, plus WebSocket streaming for live signal delivery.",
    },
    {
        q: "What is the prediction update frequency?",
        a: "Predictions refresh on every closed 1-hour candle. The ensemble re-evaluates all 5 models (LSTM, ARIMA, XGBoost, Prophet, TFT) and recalculates SHAP feature importance with each update cycle.",
    },
];

export default function PricingPage() {
    const [openFaq, setOpenFaq] = useState<number | null>(null);
    const [billing, setBilling] = useState<"monthly" | "annual">("monthly");

    return (
        <div style={{ background: "#0b1326", minHeight: "100vh" }}>
            <Navbar />
            <div className="pt-16">
                <Ticker />
            </div>

            <main className="pt-8">
                {/* Hero */}
                <section className="px-10 py-20 text-center relative overflow-hidden">
                    <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                            background: "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(78,222,163,0.07) 0%, transparent 70%)",
                        }}
                    />
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <div
                            className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-6 text-xs font-bold uppercase tracking-widest"
                            style={{ background: "rgba(78,222,163,0.1)", color: "#4edea3", border: "1px solid rgba(78,222,163,0.3)" }}
                        >
                            <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: "#4edea3" }} />
                            Institutional Intelligence Tiers
                        </div>
                        <h1 className="text-5xl lg:text-6xl font-extrabold tracking-tighter mb-6" style={{ color: "#dae2fd" }}>
                            Choose Your<br />
                            <span style={{ color: "#4edea3" }}>Signal Tier</span>
                        </h1>
                        <p className="text-lg max-w-2xl mx-auto mb-10" style={{ color: "#c6c6cd" }}>
                            From free market data to institutional-grade AI nodes. Select the intelligence level your operation demands.
                        </p>

                        {/* Billing toggle */}
                        <div className="inline-flex items-center gap-1 p-1 rounded-sm" style={{ background: "#131b2e", border: "1px solid rgba(69,70,77,0.3)" }}>
                            {(["monthly", "annual"] as const).map((b) => (
                                <button
                                    key={b}
                                    onClick={() => setBilling(b)}
                                    className="px-5 py-2 text-xs font-bold uppercase tracking-widest rounded-sm transition-all"
                                    style={{
                                        background: billing === b ? "#4edea3" : "transparent",
                                        color: billing === b ? "#003824" : "#909097",
                                    }}
                                >
                                    {b === "annual" ? "Annual (−20%)" : "Monthly"}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                </section>

                {/* Pricing Cards */}
                <section className="px-10 pb-20">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                        {TIERS.map((tier, i) => (
                            <motion.div
                                key={tier.id}
                                className="p-8 rounded-lg flex flex-col relative"
                                style={{
                                    background: tier.bg,
                                    border: `${tier.highlight ? "2px" : "1px"} solid ${tier.borderColor}`,
                                }}
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: i * 0.1 }}
                                whileHover={{ y: -4 }}
                            >
                                {tier.badge && (
                                    <div
                                        className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter"
                                        style={{ background: "#4edea3", color: "#003824" }}
                                    >
                                        {tier.badge}
                                    </div>
                                )}

                                <div className="mb-8">
                                    <div className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: tier.color }}>
                                        {tier.tier}
                                    </div>
                                    <h3 className="text-2xl font-bold mb-4" style={{ color: "#dae2fd" }}>{tier.name}</h3>
                                    <div className="text-4xl font-extrabold tracking-tighter" style={{ color: "#dae2fd" }}>
                                        {tier.price === "Custom" ? "Custom" : billing === "annual" && tier.price !== "$0"
                                            ? `$${Math.round(parseInt(tier.price.slice(1)) * 0.8)}`
                                            : tier.price}
                                        {tier.period && (
                                            <span className="text-sm font-normal ml-1" style={{ color: "#909097" }}>
                                                {tier.period}
                                            </span>
                                        )}
                                    </div>
                                    {billing === "annual" && tier.price !== "$0" && tier.price !== "Custom" && (
                                        <div className="text-xs mt-1" style={{ color: "#4edea3" }}>
                                            Billed annually — save 20%
                                        </div>
                                    )}
                                </div>

                                <ul className="space-y-3 mb-10 flex-1">
                                    {tier.features.map((f) => (
                                        <li key={f.label} className="flex items-center gap-3 text-sm" style={{ color: f.included ? "#dae2fd" : "#45464d" }}>
                                            <span
                                                className="material-symbols-outlined text-lg flex-shrink-0"
                                                style={{ color: f.included ? tier.color : "#45464d", fontSize: 18 }}
                                            >
                                                {f.included ? "check_circle" : "cancel"}
                                            </span>
                                            {f.label}
                                        </li>
                                    ))}
                                </ul>

                                {tier.id === "free" ? (
                                    <Link href="/dashboard">
                                        <button
                                            className="w-full py-3 font-bold rounded-sm transition-all hover:bg-[#222a3d]"
                                            style={{ border: "1px solid #909097", color: "#dae2fd" }}
                                        >
                                            {tier.cta}
                                        </button>
                                    </Link>
                                ) : tier.ctaVariant === "primary" ? (
                                    <Link href="/dashboard">
                                        <button
                                            className="w-full py-3 font-bold rounded-sm transition-all hover:brightness-110"
                                            style={{ background: "#4edea3", color: "#003824" }}
                                        >
                                            {tier.cta}
                                        </button>
                                    </Link>
                                ) : (
                                    <button
                                        className="w-full py-3 font-bold rounded-sm transition-all hover:bg-[#1a1200]"
                                        style={{ border: "1px solid #e9c349", color: "#e9c349" }}
                                    >
                                        {tier.cta}
                                    </button>
                                )}
                            </motion.div>
                        ))}
                    </div>
                </section>

                {/* Feature comparison table */}
                <section className="px-10 pb-24" style={{ background: "#060e20" }}>
                    <div className="max-w-6xl mx-auto pt-20">
                        <h2 className="text-3xl font-extrabold tracking-tighter mb-3 text-center" style={{ color: "#dae2fd" }}>
                            Full Feature Comparison
                        </h2>
                        <p className="text-center mb-14 text-sm" style={{ color: "#c6c6cd" }}>
                            Everything you need to run a world-class quant operation.
                        </p>

                        <div className="rounded-lg overflow-hidden" style={{ border: "1px solid rgba(69,70,77,0.15)" }}>
                            <table className="w-full text-left">
                                <thead>
                                    <tr style={{ background: "#131b2e", borderBottom: "1px solid rgba(69,70,77,0.2)" }}>
                                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest" style={{ color: "#909097", width: "40%" }}>Feature</th>
                                        {TIERS.map((t) => (
                                            <th key={t.id} className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-center" style={{ color: t.color }}>
                                                {t.name}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { label: "Coins tracked", vals: ["Top 10", "Top 100+", "Unlimited"] },
                                        { label: "Prediction horizons", vals: ["24h only", "1h / 24h / 7d / 30d", "1h / 24h / 7d / 30d"] },
                                        { label: "Model ensemble", vals: ["Basic (3 models)", "Full (5 models)", "Custom + fine-tuned"] },
                                        { label: "XAI / SHAP panel", vals: ["—", "✓", "✓"] },
                                        { label: "Portfolio tracker", vals: ["—", "✓", "✓"] },
                                        { label: "On-Chain metrics", vals: ["—", "✓", "✓ (dedicated)"] },
                                        { label: "Backtesting lab", vals: ["—", "Walk-forward", "Custom periods"] },
                                        { label: "Alert rules", vals: ["—", "20 rules", "Unlimited"] },
                                        { label: "API access", vals: ["—", "5k req/day", "Unlimited + sub-ms"] },
                                        { label: "Data latency", vals: ["30s", "10s", "Sub-second"] },
                                        { label: "White-label reports", vals: ["—", "—", "✓"] },
                                        { label: "SLA", vals: ["Best effort", "99.9%", "99.99% + SOC 2"] },
                                        { label: "Support", vals: ["Community", "Email 24h", "Dedicated manager"] },
                                    ].map((row, ri) => (
                                        <tr
                                            key={row.label}
                                            style={{ background: ri % 2 === 0 ? "#0b1326" : "#060e20", borderBottom: "1px solid rgba(69,70,77,0.1)" }}
                                        >
                                            <td className="px-6 py-4 text-sm" style={{ color: "#c6c6cd" }}>{row.label}</td>
                                            {row.vals.map((v, vi) => (
                                                <td key={vi} className="px-6 py-4 text-sm text-center font-mono" style={{ color: v === "—" ? "#45464d" : TIERS[vi].color }}>
                                                    {v}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>

                {/* Stats banner */}
                <section className="px-10 py-16" style={{ background: "#131b2e" }}>
                    <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-10 text-center">
                        {[
                            { val: "62%+", label: "Directional Accuracy" },
                            { val: "$2.4B+", label: "Assets Tracked" },
                            { val: "40k+", label: "Active Users" },
                            { val: "99.9%", label: "Platform Uptime" },
                        ].map((s) => (
                            <div key={s.label}>
                                <div className="text-4xl font-extrabold font-mono" style={{ color: "#4edea3" }}>{s.val}</div>
                                <div className="text-xs uppercase tracking-widest mt-2" style={{ color: "#909097" }}>{s.label}</div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* FAQ */}
                <section className="px-10 py-24">
                    <div className="max-w-3xl mx-auto">
                        <h2 className="text-3xl font-extrabold tracking-tighter mb-3 text-center" style={{ color: "#dae2fd" }}>
                            Frequently Asked Questions
                        </h2>
                        <p className="text-center mb-14 text-sm" style={{ color: "#c6c6cd" }}>
                            Everything you need to know about CryptoVision AI.
                        </p>

                        <div className="space-y-3">
                            {FAQS.map((faq, i) => (
                                <motion.div
                                    key={i}
                                    className="rounded-lg overflow-hidden"
                                    style={{ background: "#131b2e", border: "1px solid rgba(69,70,77,0.15)" }}
                                    initial={false}
                                >
                                    <button
                                        className="w-full px-6 py-5 flex justify-between items-center text-left"
                                        onClick={() => setOpenFaq(openFaq === i ? null : i)}
                                    >
                                        <span className="text-sm font-bold" style={{ color: "#dae2fd" }}>{faq.q}</span>
                                        <span
                                            className="material-symbols-outlined flex-shrink-0 transition-transform"
                                            style={{
                                                color: "#4edea3",
                                                fontSize: 20,
                                                transform: openFaq === i ? "rotate(180deg)" : "none",
                                                transition: "transform 0.2s",
                                            }}
                                        >
                                            expand_more
                                        </span>
                                    </button>
                                    {openFaq === i && (
                                        <div className="px-6 pb-5">
                                            <p className="text-sm leading-relaxed" style={{ color: "#c6c6cd" }}>{faq.a}</p>
                                        </div>
                                    )}
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* CTA Banner */}
                <section className="px-10 py-24" style={{ background: "#060e20" }}>
                    <motion.div
                        className="max-w-4xl mx-auto text-center p-16 rounded-lg relative overflow-hidden"
                        style={{ background: "#131b2e", border: "1px solid rgba(78,222,163,0.2)" }}
                        initial={{ opacity: 0, scale: 0.97 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5 }}
                        viewport={{ once: true }}
                    >
                        <div
                            className="absolute inset-0 pointer-events-none"
                            style={{ background: "radial-gradient(ellipse 60% 50% at 50% 0%, rgba(78,222,163,0.06) 0%, transparent 70%)" }}
                        />
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-6 text-xs font-bold uppercase tracking-widest" style={{ background: "rgba(78,222,163,0.1)", color: "#4edea3", border: "1px solid rgba(78,222,163,0.3)" }}>
                            <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: "#4edea3" }} />
                            Start today — no credit card required
                        </div>
                        <h2 className="text-4xl font-extrabold tracking-tighter mb-4" style={{ color: "#dae2fd" }}>
                            Ready to Trade with<br />
                            <span style={{ color: "#4edea3" }}>Institutional Intelligence?</span>
                        </h2>
                        <p className="text-lg mb-10" style={{ color: "#c6c6cd" }}>
                            Join 40,000+ traders leveraging AI-powered signals on CryptoVision AI.
                        </p>
                        <div className="flex flex-wrap justify-center gap-4">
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
                                className="px-8 py-4 font-bold rounded-sm transition-all hover:bg-[#1a1200]"
                                style={{ border: "1px solid #e9c349", color: "#e9c349" }}
                            >
                                Contact Sales
                            </button>
                        </div>
                    </motion.div>
                </section>
            </main>

            <footer
                className="w-full flex flex-col md:flex-row justify-between items-center gap-6 py-12 px-10"
                style={{ background: "#0b1326", borderTop: "1px solid rgba(69,70,77,0.15)" }}
            >
                <div className="text-xs" style={{ color: "#c6c6cd" }}>© 2026 CryptoVision AI. Institutional Intelligence Secured.</div>
                <div className="flex gap-8">
                    {["Documentation", "API Reference", "Privacy Policy", "Terms of Service"].map((l) => (
                        <span key={l} className="text-xs cursor-pointer hover:text-[#4edea3] transition-colors" style={{ color: "#c6c6cd" }}>
                            {l}
                        </span>
                    ))}
                </div>
            </footer>
        </div>
    );
}
