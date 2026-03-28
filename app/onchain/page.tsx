"use client";
import { useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import Ticker from "@/components/layout/Ticker";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    AreaChart, Area, LineChart, Line, Legend,
} from "recharts";

// ── Mock on-chain data ──────────────────────────────────────────────────────

const COINS = ["BTC", "ETH", "SOL", "BNB", "ADA"];
const [selectedCoinDefault] = ["BTC"];

const exchangeFlows = Array.from({ length: 14 }, (_, i) => ({
    day: `Mar ${i + 14}`,
    inflow: Math.round(3000 + Math.random() * 4000),
    outflow: Math.round(3500 + Math.random() * 3000),
}));

const hashRate = Array.from({ length: 12 }, (_, i) => ({
    month: `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][i]}`,
    hashRate: +(580 + i * 12 + Math.random() * 30).toFixed(1),
}));

const activeAddresses = Array.from({ length: 14 }, (_, i) => ({
    day: `Mar ${i + 14}`,
    addresses: Math.round(850000 + Math.random() * 200000),
}));

const WHALE_MOVES = [
    { time: "2m ago", from: "0x3f4a...8c2d", to: "Binance", amount: "4,820 BTC", usd: "$316.2M", type: "Exchange Inflow", color: "#ffb4ab" },
    { time: "8m ago", from: "Coinbase", to: "0x7b2e...1a9f", amount: "12,400 ETH", usd: "$43.8M", type: "Exchange Outflow", color: "#4edea3" },
    { time: "23m ago", from: "0xc91d...4f7b", to: "0x2a3e...9d1c", amount: "890,000 SOL", usd: "$129.4M", type: "Whale Transfer", color: "#e9c349" },
    { time: "1h ago", from: "Unknown", to: "Kraken", amount: "2,100 BTC", usd: "$137.5M", type: "Exchange Inflow", color: "#ffb4ab" },
    { time: "2h ago", from: "Binance", to: "0x5d8f...3c2a", amount: "45,000 ETH", usd: "$159.1M", type: "Exchange Outflow", color: "#4edea3" },
    { time: "3h ago", from: "OKX", to: "0xf3a1...8e4d", amount: "1,630 BTC", usd: "$106.8M", type: "Exchange Outflow", color: "#4edea3" },
    { time: "5h ago", from: "0x8c2b...d5f1", to: "Binance", amount: "26,000 ETH", usd: "$91.9M", type: "Exchange Inflow", color: "#ffb4ab" },
];

const METRIC_CARDS = [
    { label: "Exchange Netflow (24h)", val: "−8,420 BTC", sub: "Bullish outflow signal", subColor: "#4edea3", icon: "swap_horiz" },
    { label: "Whale Wallet Inflows", val: "+$892M", sub: "3 large buys detected", subColor: "#4edea3", icon: "account_balance_wallet" },
    { label: "Hash Rate (EH/s)", val: "682.4", sub: "+2.1% from last week", subColor: "#adc6ff", icon: "memory" },
    { label: "Active Addresses (24h)", val: "1.04M", sub: "Highest in 30 days", subColor: "#e9c349", icon: "people" },
];

const tooltip = {
    contentStyle: { background: "#131b2e", border: "1px solid #2d3449", borderRadius: 4, fontSize: 11 },
    labelStyle: { color: "#c6c6cd" },
};

export default function OnChainPage() {
    const [selectedCoin, setSelectedCoin] = useState("BTC");
    const [flowView, setFlowView] = useState<"all" | "inflow" | "outflow">("all");

    return (
        <div style={{ background: "#0b1326", minHeight: "100vh" }}>
            <Navbar />
            <Ticker />
            <Sidebar />

            <main className="ml-64 pt-24 p-10 min-h-screen">
                {/* Header */}
                <div className="mb-10">
                    <div className="flex items-center gap-3 mb-2">
                        <span className="material-symbols-outlined" style={{ color: "#4edea3", fontSize: 28 }}>account_tree</span>
                        <h1 className="text-3xl font-extrabold tracking-tight" style={{ color: "#dae2fd" }}>On-Chain Metrics</h1>
                    </div>
                    <p className="text-sm" style={{ color: "#c6c6cd" }}>
                        Real-time blockchain analytics — exchange flows, whale tracking, network health, and miner activity.
                    </p>
                </div>

                {/* Coin selector */}
                <div className="flex gap-2 mb-10">
                    {COINS.map((c) => (
                        <button
                            key={c}
                            onClick={() => setSelectedCoin(c)}
                            className="px-4 py-1.5 text-xs font-bold rounded-sm uppercase tracking-widest transition-all"
                            style={{
                                background: selectedCoin === c ? "rgba(78,222,163,0.15)" : "#131b2e",
                                color: selectedCoin === c ? "#4edea3" : "#909097",
                                border: selectedCoin === c ? "1px solid rgba(78,222,163,0.4)" : "1px solid rgba(69,70,77,0.2)",
                            }}
                        >
                            {c}
                        </button>
                    ))}
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
                    {METRIC_CARDS.map((m) => (
                        <div key={m.label} className="p-6 rounded-lg" style={{ background: "#131b2e" }}>
                            <div className="flex justify-between items-start mb-4">
                                <span className="text-[10px] font-mono uppercase tracking-widest" style={{ color: "#adc6ff" }}>{m.label}</span>
                                <span className="material-symbols-outlined" style={{ color: "#adc6ff", fontSize: 20, opacity: 0.5 }}>{m.icon}</span>
                            </div>
                            <div className="text-2xl font-bold font-mono" style={{ color: "#dae2fd" }}>{m.val}</div>
                            <div className="text-xs mt-1" style={{ color: m.subColor }}>{m.sub}</div>
                        </div>
                    ))}
                </div>

                {/* Exchange Flows Chart */}
                <div className="grid grid-cols-12 gap-8 mb-10">
                    <div className="col-span-12 lg:col-span-8 p-6 rounded-lg" style={{ background: "#131b2e" }}>
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h2 className="text-sm font-bold uppercase tracking-widest" style={{ color: "#dae2fd" }}>
                                    Exchange Flows — {selectedCoin} (14d)
                                </h2>
                                <p className="text-[10px] mt-1" style={{ color: "#909097" }}>
                                    Outflows bullish (coins leaving exchanges) · Inflows bearish (coins entering exchanges)
                                </p>
                            </div>
                            <div className="flex gap-1">
                                {(["all", "inflow", "outflow"] as const).map((v) => (
                                    <button
                                        key={v}
                                        onClick={() => setFlowView(v)}
                                        className="px-3 py-1 text-[10px] font-bold rounded-sm uppercase"
                                        style={{
                                            background: flowView === v ? "#222a3d" : "transparent",
                                            color: flowView === v ? "#dae2fd" : "#909097",
                                        }}
                                    >
                                        {v}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={exchangeFlows} barSize={12}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(69,70,77,0.2)" />
                                <XAxis dataKey="day" tick={{ fill: "#909097", fontSize: 9 }} axisLine={false} />
                                <YAxis tick={{ fill: "#909097", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                                <Tooltip {...tooltip} formatter={(v: number) => `${v.toLocaleString()} ${selectedCoin}`} />
                                <Legend wrapperStyle={{ fontSize: 10, color: "#909097" }} />
                                {(flowView === "all" || flowView === "inflow") && (
                                    <Bar dataKey="inflow" name="Inflow" fill="#ffb4ab" radius={[3, 3, 0, 0]} />
                                )}
                                {(flowView === "all" || flowView === "outflow") && (
                                    <Bar dataKey="outflow" name="Outflow" fill="#4edea3" radius={[3, 3, 0, 0]} />
                                )}
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Net Flow Gauge */}
                    <div className="col-span-12 lg:col-span-4 p-6 rounded-lg flex flex-col" style={{ background: "#131b2e" }}>
                        <h3 className="text-sm font-bold uppercase tracking-widest mb-6" style={{ color: "#dae2fd" }}>
                            7-Day Net Flow Signal
                        </h3>
                        <div className="flex-1 flex flex-col justify-center space-y-5">
                            {[
                                { label: "BTC", netflow: -8420, max: 15000 },
                                { label: "ETH", netflow: 12800, max: 50000 },
                                { label: "SOL", netflow: -145000, max: 300000 },
                                { label: "BNB", netflow: 3200, max: 20000 },
                                { label: "ADA", netflow: -8500000, max: 20000000 },
                            ].map((item) => {
                                const isOut = item.netflow < 0;
                                const pct = Math.min(Math.abs(item.netflow) / item.max * 100, 100);
                                return (
                                    <div key={item.label}>
                                        <div className="flex justify-between text-[10px] mb-1">
                                            <span className="font-mono font-bold" style={{ color: "#dae2fd" }}>{item.label}</span>
                                            <span style={{ color: isOut ? "#4edea3" : "#ffb4ab" }}>
                                                {isOut ? "OUTFLOW" : "INFLOW"} {isOut ? "↑ Bullish" : "↓ Bearish"}
                                            </span>
                                        </div>
                                        <div className="h-2 rounded-full overflow-hidden" style={{ background: "#2d3449" }}>
                                            <div
                                                className="h-full rounded-full"
                                                style={{ width: `${pct}%`, background: isOut ? "#4edea3" : "#ffb4ab" }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <div
                            className="mt-6 p-3 rounded-sm text-xs"
                            style={{ background: "rgba(78,222,163,0.05)", borderLeft: "2px solid #4edea3", color: "#c6c6cd" }}
                        >
                            Net outflow from exchanges is a <strong style={{ color: "#4edea3" }}>bullish signal</strong> — coins moving to cold storage signals reduced sell pressure.
                        </div>
                    </div>
                </div>

                {/* Hash Rate + Active Addresses */}
                <div className="grid grid-cols-12 gap-8 mb-10">
                    <div className="col-span-12 lg:col-span-6 p-6 rounded-lg" style={{ background: "#131b2e" }}>
                        <h3 className="text-sm font-bold uppercase tracking-widest mb-6" style={{ color: "#dae2fd" }}>
                            BTC Network Hash Rate (EH/s)
                        </h3>
                        <ResponsiveContainer width="100%" height={220}>
                            <AreaChart data={hashRate}>
                                <defs>
                                    <linearGradient id="hrGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#adc6ff" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#adc6ff" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(69,70,77,0.2)" />
                                <XAxis dataKey="month" tick={{ fill: "#909097", fontSize: 9 }} axisLine={false} />
                                <YAxis domain={[550, 720]} tick={{ fill: "#909097", fontSize: 10 }} axisLine={false} tickLine={false} />
                                <Tooltip {...tooltip} formatter={(v: number) => `${v.toFixed(1)} EH/s`} />
                                <Area type="monotone" dataKey="hashRate" stroke="#adc6ff" fill="url(#hrGrad)" strokeWidth={2} dot={false} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="col-span-12 lg:col-span-6 p-6 rounded-lg" style={{ background: "#131b2e" }}>
                        <h3 className="text-sm font-bold uppercase tracking-widest mb-6" style={{ color: "#dae2fd" }}>
                            Active Addresses (14d)
                        </h3>
                        <ResponsiveContainer width="100%" height={220}>
                            <LineChart data={activeAddresses}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(69,70,77,0.2)" />
                                <XAxis dataKey="day" tick={{ fill: "#909097", fontSize: 9 }} axisLine={false} />
                                <YAxis tick={{ fill: "#909097", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                                <Tooltip {...tooltip} formatter={(v: number) => v.toLocaleString()} />
                                <Line type="monotone" dataKey="addresses" stroke="#e9c349" strokeWidth={2} dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Whale Tracker */}
                <div className="rounded-lg overflow-hidden mb-10" style={{ background: "#131b2e" }}>
                    <div className="px-6 py-4 flex justify-between items-center" style={{ borderBottom: "1px solid rgba(69,70,77,0.1)" }}>
                        <div>
                            <h2 className="text-sm font-bold uppercase tracking-widest" style={{ color: "#dae2fd" }}>
                                Whale Alert — Large Transactions (&gt;$50M)
                            </h2>
                            <p className="text-[10px] mt-0.5" style={{ color: "#909097" }}>Live-updating large wallet movements across major blockchains</p>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-1 rounded-full" style={{ background: "rgba(78,222,163,0.1)", border: "1px solid rgba(78,222,163,0.3)" }}>
                            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "#4edea3" }} />
                            <span className="text-[10px] font-bold" style={{ color: "#4edea3" }}>LIVE</span>
                        </div>
                    </div>
                    <table className="w-full text-left">
                        <thead style={{ background: "#2d3449" }}>
                            <tr>
                                {["Time", "From", "To", "Amount", "USD Value", "Type"].map((h) => (
                                    <th key={h} className="px-6 py-3 text-[10px] font-mono uppercase tracking-widest" style={{ color: "#909097" }}>
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {WHALE_MOVES.map((w, i) => (
                                <tr
                                    key={i}
                                    style={{ borderBottom: "1px solid rgba(69,70,77,0.1)" }}
                                    onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "#222a3d")}
                                    onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "transparent")}
                                >
                                    <td className="px-6 py-4 text-xs font-mono" style={{ color: "#909097" }}>{w.time}</td>
                                    <td className="px-6 py-4 text-xs font-mono" style={{ color: "#c6c6cd" }}>{w.from}</td>
                                    <td className="px-6 py-4 text-xs font-mono" style={{ color: "#c6c6cd" }}>{w.to}</td>
                                    <td className="px-6 py-4 text-xs font-mono font-bold" style={{ color: "#dae2fd" }}>{w.amount}</td>
                                    <td className="px-6 py-4 text-sm font-bold font-mono" style={{ color: "#dae2fd" }}>{w.usd}</td>
                                    <td className="px-6 py-4">
                                        <span
                                            className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-tighter"
                                            style={{ background: `${w.color}15`, color: w.color }}
                                        >
                                            {w.type}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Supply Distribution */}
                <div className="grid grid-cols-12 gap-6 mb-10">
                    <div className="col-span-12 lg:col-span-6 p-6 rounded-lg" style={{ background: "#131b2e" }}>
                        <h3 className="text-sm font-bold uppercase tracking-widest mb-6" style={{ color: "#dae2fd" }}>
                            BTC — Supply Distribution by Holder Age
                        </h3>
                        <div className="space-y-4">
                            {[
                                { label: "Long-Term Holders (>1yr)", pct: 68.4, color: "#4edea3" },
                                { label: "Medium-Term (3m–1yr)", pct: 14.2, color: "#adc6ff" },
                                { label: "Short-Term (<3mo)", pct: 11.6, color: "#e9c349" },
                                { label: "Exchange Reserves", pct: 5.8, color: "#ffb4ab" },
                            ].map((row) => (
                                <div key={row.label}>
                                    <div className="flex justify-between text-[10px] mb-1">
                                        <span style={{ color: "#c6c6cd" }}>{row.label}</span>
                                        <span className="font-mono font-bold" style={{ color: row.color }}>{row.pct}%</span>
                                    </div>
                                    <div className="h-2 rounded-full overflow-hidden" style={{ background: "#2d3449" }}>
                                        <div className="h-full rounded-full" style={{ width: `${row.pct}%`, background: row.color }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-6 p-3 rounded-sm text-xs" style={{ background: "rgba(78,222,163,0.05)", borderLeft: "2px solid #4edea3", color: "#c6c6cd" }}>
                            68.4% of supply held by long-term holders — historically a <strong style={{ color: "#4edea3" }}>bullish regime indicator</strong>.
                        </div>
                    </div>

                    <div className="col-span-12 lg:col-span-6 p-6 rounded-lg" style={{ background: "#131b2e" }}>
                        <h3 className="text-sm font-bold uppercase tracking-widest mb-6" style={{ color: "#dae2fd" }}>
                            Miner Revenue & Difficulty
                        </h3>
                        <div className="grid grid-cols-2 gap-4 mb-6">
                            {[
                                { label: "Daily Miner Revenue", val: "$42.8M", sub: "+5.2% vs 7d avg", subColor: "#4edea3" },
                                { label: "Mining Difficulty", val: "92.67T", sub: "ATH — epoch +3.2%", subColor: "#e9c349" },
                                { label: "Mempool Size", val: "124 MB", sub: "Normal — est. 12min confirm", subColor: "#adc6ff" },
                                { label: "Avg Fee (sat/vB)", val: "18.4", sub: "Low activity period", subColor: "#909097" },
                            ].map((m) => (
                                <div key={m.label} className="p-4 rounded-sm" style={{ background: "#222a3d" }}>
                                    <div className="text-[10px] uppercase tracking-widest mb-2" style={{ color: "#909097" }}>{m.label}</div>
                                    <div className="text-xl font-bold font-mono" style={{ color: "#dae2fd" }}>{m.val}</div>
                                    <div className="text-[10px] mt-1" style={{ color: m.subColor }}>{m.sub}</div>
                                </div>
                            ))}
                        </div>
                        <div className="p-3 rounded-sm text-xs" style={{ background: "rgba(233,195,73,0.05)", borderLeft: "2px solid #e9c349", color: "#c6c6cd" }}>
                            Mining difficulty at ATH indicates strong miner conviction and network security — historically aligns with <strong style={{ color: "#e9c349" }}>pre-bull market phases</strong>.
                        </div>
                    </div>
                </div>
            </main>

            <footer className="ml-64 py-10 px-10 flex justify-between items-center" style={{ background: "#0b1326", borderTop: "1px solid rgba(69,70,77,0.15)" }}>
                <span className="text-xs" style={{ color: "#c6c6cd" }}>© 2026 CryptoVision AI. On-chain data is provided for informational purposes only.</span>
                <span className="text-xs" style={{ color: "#909097" }}>Data sources: Glassnode, CryptoQuant, Blockchain.com</span>
            </footer>
        </div>
    );
}
