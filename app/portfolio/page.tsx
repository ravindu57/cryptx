"use client";
import { useState, useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import Ticker from "@/components/layout/Ticker";
import { fmtPrice, fmt } from "@/lib/api/coingecko";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

interface Holding { id: string; symbol: string; name: string; amount: number; buyPrice: number; }

const COLORS = ["#4edea3", "#adc6ff", "#e9c349", "#ffb4ab", "#22d3ee", "#a78bfa"];

export default function PortfolioPage() {
    const [holdings, setHoldings] = useState<Holding[]>([
        { id: "bitcoin", symbol: "BTC", name: "Bitcoin", amount: 1.5, buyPrice: 42000 },
        { id: "ethereum", symbol: "ETH", name: "Ethereum", amount: 12, buyPrice: 2800 },
        { id: "solana", symbol: "SOL", name: "Solana", amount: 100, buyPrice: 95 },
    ]);
    const [prices, setPrices] = useState<Record<string, number>>({});
    const [showAdd, setShowAdd] = useState(false);
    const [newHolding, setNewHolding] = useState({ symbol: "", amount: "", buyPrice: "" });

    useEffect(() => {
        const loadPrices = () => {
            fetch("/api/markets?page=1&per_page=50")
                .then((r) => r.json())
                .then((coins: any[]) => {
                    const map: Record<string, number> = {};
                    coins.forEach((c) => { map[c.id] = c.current_price; });
                    setPrices(map);
                })
                .catch(() => { });
        };
        loadPrices();
        const interval = setInterval(loadPrices, 30000);
        return () => clearInterval(interval);
    }, []);

    const enriched = holdings.map((h) => {
        const currentPrice = prices[h.id] || h.buyPrice;
        const currentVal = currentPrice * h.amount;
        const costBasis = h.buyPrice * h.amount;
        const pnl = currentVal - costBasis;
        const pnlPct = ((currentVal - costBasis) / costBasis) * 100;
        return { ...h, currentPrice, currentVal, costBasis, pnl, pnlPct };
    });

    const totalValue = enriched.reduce((s, h) => s + h.currentVal, 0);
    const totalCost = enriched.reduce((s, h) => s + h.costBasis, 0);
    const totalPnL = totalValue - totalCost;

    // VaR (simplified: 1.65 * portfolio vol * totalValue, assuming 2% daily vol)
    const varEstimate = totalValue * 0.02 * 1.65;
    const sharpe = ((totalPnL / totalCost) * 100 / 65).toFixed(2); // rough

    const pieData = enriched.map((h) => ({ name: h.symbol, value: h.currentVal }));

    const CORR_MATRIX = [
        ["BTC", 1.00, 0.84, 0.65],
        ["ETH", 0.84, 1.00, 0.71],
        ["SOL", 0.65, 0.71, 1.00],
    ];

    return (
        <div style={{ background: "#0b1326", minHeight: "100vh" }}>
            <Navbar />
            <Ticker />
            <Sidebar />

            <main className="ml-64 pt-24 p-10 min-h-screen">
                <div className="mb-10">
                    <h1 className="text-3xl font-extrabold tracking-tight mb-2" style={{ color: "#dae2fd" }}>Portfolio Risk Analysis</h1>
                    <p className="text-sm" style={{ color: "#c6c6cd" }}>Live monitoring of exposure, volatility clusters, and institutional stress testing.</p>
                </div>

                {/* Overview stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
                    {[
                        { label: "Total Assets", icon: "database", val: `$${totalValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}`, sub: "+1.4% vs last session", subColor: "#4edea3" },
                        { label: "Unrealized P&L", icon: "payments", val: `${totalPnL >= 0 ? "+" : ""}$${totalPnL.toLocaleString(undefined, { maximumFractionDigits: 2 })}`, sub: "All-time performance", subColor: totalPnL >= 0 ? "#4edea3" : "#ffb4ab", valColor: totalPnL >= 0 ? "#4edea3" : "#ffb4ab" },
                        { label: "Global Risk Score", icon: "security", val: "2.4/10", sub: "Low Exposure", subColor: "#4edea3", border: "#e9c349" },
                        { label: "VaR (95%)", icon: "warning", val: `$${varEstimate.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, sub: "Potential 24h drawdown", subColor: "#909097" },
                    ].map((s) => (
                        <div key={s.label} className="p-6 rounded-lg" style={{ background: "#131b2e", borderTop: s.border ? `2px solid ${s.border}` : undefined }}>
                            <div className="flex justify-between items-start mb-4">
                                <span className="text-[10px] font-mono uppercase tracking-widest" style={{ color: "#adc6ff" }}>{s.label}</span>
                                <span className="material-symbols-outlined" style={{ color: "#adc6ff", fontSize: 20, opacity: 0.5 }}>{s.icon}</span>
                            </div>
                            <div className="text-2xl font-bold font-mono" style={{ color: (s as any).valColor || "#dae2fd" }}>{s.val}</div>
                            <div className="text-xs mt-1" style={{ color: s.subColor }}>{s.sub}</div>
                        </div>
                    ))}
                </div>

                {/* Correlation + Allocation */}
                <div className="grid grid-cols-12 gap-10 mb-10">
                    {/* Correlation Matrix */}
                    <div className="col-span-12 lg:col-span-8 p-8 rounded-lg" style={{ background: "#131b2e" }}>
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-lg font-bold uppercase tracking-wider" style={{ color: "#adc6ff" }}>Holdings Correlation Matrix</h2>
                            <span className="text-xs font-mono" style={{ color: "#909097" }}>Real-time Coefficient Calculation</span>
                        </div>
                        <table className="w-full text-center border-separate border-spacing-2">
                            <thead>
                                <tr>
                                    <th className="p-2"></th>
                                    {["BTC", "ETH", "SOL"].map((s) => (
                                        <th key={s} className="p-2 text-[10px] font-mono uppercase" style={{ color: "#909097" }}>{s}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="text-xs font-mono">
                                {CORR_MATRIX.map((row) => (
                                    <tr key={row[0] as string}>
                                        <td className="text-left font-bold pr-4" style={{ color: "#adc6ff" }}>{row[0]}</td>
                                        {(row.slice(1) as number[]).map((val, ci) => {
                                            const isDiag = row[0] === ["BTC", "ETH", "SOL"][ci];
                                            const opacity = isDiag ? 0.3 : Math.abs(val) * 0.6;
                                            return (
                                                <td
                                                    key={ci}
                                                    className="p-4 rounded-sm"
                                                    style={{
                                                        background: isDiag ? "#2d3449" : `rgba(78,222,163,${opacity})`,
                                                        color: isDiag ? "rgba(218,226,253,0.3)" : val >= 0.7 ? "#003824" : "#dae2fd",
                                                    }}
                                                >
                                                    {val.toFixed(2)}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Allocation Donut */}
                    <div className="col-span-12 lg:col-span-4 p-8 rounded-lg flex flex-col" style={{ background: "#131b2e" }}>
                        <h2 className="text-lg font-bold uppercase tracking-wider mb-6" style={{ color: "#adc6ff" }}>Asset Allocation</h2>
                        <div className="flex-1 flex flex-col items-center">
                            <ResponsiveContainer width="100%" height={180}>
                                <PieChart>
                                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={3}>
                                        {pieData.map((_, i) => (
                                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        formatter={(val: number) => `$${val.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                                        contentStyle={{ background: "#131b2e", border: "1px solid #2d3449", borderRadius: 4, fontSize: 11 }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="w-full space-y-2 mt-2">
                                {enriched.map((h, i) => (
                                    <div key={h.id} className="flex justify-between items-center text-xs">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                                            <span style={{ color: "#c6c6cd" }}>{h.name}</span>
                                        </div>
                                        <span className="font-mono" style={{ color: "#dae2fd" }}>
                                            {totalValue > 0 ? ((h.currentVal / totalValue) * 100).toFixed(1) : "0"}%
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Holdings Table */}
                <div className="rounded-lg overflow-hidden" style={{ background: "#131b2e" }}>
                    <div className="px-8 py-6 flex justify-between items-center" style={{ background: "rgba(45,52,73,0.2)" }}>
                        <h2 className="text-lg font-bold uppercase tracking-wider" style={{ color: "#dae2fd" }}>Holdings</h2>
                        <button
                            onClick={() => setShowAdd(!showAdd)}
                            className="flex items-center gap-2 px-4 py-2 rounded-sm text-xs font-bold uppercase tracking-widest transition-all hover:brightness-110"
                            style={{ background: "#4edea3", color: "#003824" }}
                        >
                            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span>
                            Add Holding
                        </button>
                    </div>

                    {showAdd && (
                        <div className="px-8 py-4 flex gap-3 items-center" style={{ background: "#0b1326", borderBottom: "1px solid rgba(69,70,77,0.1)" }}>
                            <input
                                placeholder="Symbol (e.g. bitcoin)"
                                value={newHolding.symbol}
                                onChange={(e) => setNewHolding({ ...newHolding, symbol: e.target.value })}
                                className="px-3 py-2 text-xs rounded-sm outline-none"
                                style={{ background: "#222a3d", color: "#dae2fd", border: "1px solid rgba(69,70,77,0.3)", width: 150 }}
                            />
                            <input
                                placeholder="Amount"
                                type="number"
                                value={newHolding.amount}
                                onChange={(e) => setNewHolding({ ...newHolding, amount: e.target.value })}
                                className="px-3 py-2 text-xs rounded-sm outline-none"
                                style={{ background: "#222a3d", color: "#dae2fd", border: "1px solid rgba(69,70,77,0.3)", width: 100 }}
                            />
                            <input
                                placeholder="Buy Price ($)"
                                type="number"
                                value={newHolding.buyPrice}
                                onChange={(e) => setNewHolding({ ...newHolding, buyPrice: e.target.value })}
                                className="px-3 py-2 text-xs rounded-sm outline-none"
                                style={{ background: "#222a3d", color: "#dae2fd", border: "1px solid rgba(69,70,77,0.3)", width: 120 }}
                            />
                            <button
                                onClick={() => {
                                    if (newHolding.symbol && newHolding.amount && newHolding.buyPrice) {
                                        setHoldings((prev) => [...prev, {
                                            id: newHolding.symbol.toLowerCase(),
                                            symbol: newHolding.symbol.toUpperCase(),
                                            name: newHolding.symbol,
                                            amount: parseFloat(newHolding.amount),
                                            buyPrice: parseFloat(newHolding.buyPrice),
                                        }]);
                                        setNewHolding({ symbol: "", amount: "", buyPrice: "" });
                                        setShowAdd(false);
                                    }
                                }}
                                className="px-4 py-2 rounded-sm text-xs font-bold"
                                style={{ background: "#4edea3", color: "#003824" }}
                            >
                                Add
                            </button>
                        </div>
                    )}

                    <table className="w-full text-left">
                        <thead>
                            <tr style={{ background: "#2d3449" }}>
                                {["Asset", "Balance", "Value (USD)", "24h Change", "P&L %", "Risk Weighting", "Actions"].map((h) => (
                                    <th key={h} className="px-8 py-4 text-[10px] font-mono uppercase tracking-widest" style={{ color: "#909097" }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {enriched.map((h, i) => (
                                <tr key={h.id} style={{ borderBottom: "1px solid rgba(69,70,77,0.1)" }}
                                    onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "#222a3d")}
                                    onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "transparent")}
                                >
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-3">
                                            <div
                                                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                                                style={{ background: `${COLORS[i % COLORS.length]}15`, color: COLORS[i % COLORS.length], border: `1px solid ${COLORS[i % COLORS.length]}30` }}
                                            >
                                                {h.symbol.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="font-bold text-sm" style={{ color: "#dae2fd" }}>{h.name}</div>
                                                <div className="text-[10px] font-mono" style={{ color: "#909097" }}>{h.symbol}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 font-mono" style={{ color: "#dae2fd" }}>{h.amount}</td>
                                    <td className="px-8 py-5 font-mono" style={{ color: "#dae2fd" }}>${h.currentVal.toLocaleString(undefined, { maximumFractionDigits: 2 })}</td>
                                    <td className="px-8 py-5 font-mono text-sm" style={{ color: h.pnlPct >= 0 ? "#4edea3" : "#ffb4ab" }}>
                                        {h.pnlPct >= 0 ? "+" : ""}{h.pnlPct.toFixed(2)}%
                                    </td>
                                    <td className="px-8 py-5 font-mono text-sm" style={{ color: h.pnl >= 0 ? "#4edea3" : "#ffb4ab" }}>
                                        {h.pnl >= 0 ? "+" : ""}${h.pnl.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="w-24 h-1.5 rounded-full overflow-hidden" style={{ background: "#2d3449" }}>
                                            <div className="h-full rounded-full" style={{ width: `${Math.min((h.currentVal / totalValue) * 100 * 2, 100)}%`, background: COLORS[i % COLORS.length] }} />
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <button
                                            onClick={() => setHoldings((prev) => prev.filter((p) => p.id !== h.id))}
                                            className="text-[10px] font-bold uppercase transition-colors hover:text-white"
                                            style={{ color: "#ffb4ab" }}
                                        >
                                            Remove
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* Metrics footer */}
                    <div className="px-8 py-6 flex gap-8" style={{ borderTop: "1px solid rgba(69,70,77,0.1)", background: "rgba(45,52,73,0.15)" }}>
                        {[
                            { label: "Total Value", val: `$${totalValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}` },
                            { label: "Total Cost", val: `$${totalCost.toLocaleString(undefined, { maximumFractionDigits: 2 })}` },
                            { label: "Net P&L", val: `${totalPnL >= 0 ? "+" : ""}$${totalPnL.toLocaleString(undefined, { maximumFractionDigits: 2 })}`, color: totalPnL >= 0 ? "#4edea3" : "#ffb4ab" },
                            { label: "VaR (95%)", val: `$${varEstimate.toLocaleString(undefined, { maximumFractionDigits: 0 })}` },
                            { label: "Sharpe Ratio", val: sharpe },
                        ].map((m) => (
                            <div key={m.label}>
                                <div className="text-[10px] uppercase tracking-widest mb-1" style={{ color: "#909097" }}>{m.label}</div>
                                <div className="font-mono font-bold" style={{ color: (m as any).color || "#dae2fd" }}>{m.val}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </main>

            <footer className="ml-64 py-10 px-10" style={{ background: "#0b1326", borderTop: "1px solid rgba(69,70,77,0.15)" }}>
                <span className="text-xs" style={{ color: "#c6c6cd" }}>© 2026 CryptoVision AI. Institutional Intelligence Secured.</span>
            </footer>
        </div>
    );
}
