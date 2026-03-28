"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import Ticker from "@/components/layout/Ticker";
import { fmt, fmtPrice, type CoinMarket } from "@/lib/api/coingecko";
import { runEnhancedPrediction } from "@/lib/prediction/enhanced-engine";
import { LineChart, Line, ResponsiveContainer, Tooltip } from "recharts";

const FEATURED = ["bitcoin", "ethereum", "solana", "cardano", "polkadot"];

export default function DashboardPage() {
    const [coins, setCoins] = useState<CoinMarket[]>([]);
    const [global, setGlobal] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState<keyof CoinMarket>("market_cap_rank");
    const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
    const [search, setSearch] = useState("");
    const [flashMap, setFlashMap] = useState<Record<string, "up" | "down">>({});
    const [predictions, setPredictions] = useState<Record<string, any>>({});

    const loadCoins = useCallback(async () => {
        try {
            const [c, g] = await Promise.all([
                fetch("/api/markets?page=1&per_page=50").then((r) => r.json()),
                fetch("/api/global").then((r) => r.json()),
            ]);
            
            const coins = Array.isArray(c) ? c : [];
            const globalData = g?.data || {};
            
            setCoins((prev) => {
                const newFlash: Record<string, "up" | "down"> = {};
                coins.forEach((coin: CoinMarket) => {
                    const old = prev.find((p) => p.id === coin.id);
                    if (old && old.current_price !== coin.current_price) {
                        newFlash[coin.id] = coin.current_price > old.current_price ? "up" : "down";
                    }
                });
                if (Object.keys(newFlash).length > 0) {
                    setFlashMap(newFlash);
                    setTimeout(() => setFlashMap({}), 700);
                }
                return coins;
            });
            setGlobal(globalData);
        } catch (e) {
            console.error("Error loading coins:", e);
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        loadCoins();
        const interval = setInterval(loadCoins, 1000);
        return () => clearInterval(interval);
    }, [loadCoins]);

    // Run enhanced predictions for featured coins
    useEffect(() => {
        if (coins.length === 0) return;
        const featuredCoins = coins.filter((c) => FEATURED.includes(c.id));
        featuredCoins.forEach((coin) => {
            if (coin.sparkline_in_7d?.price && coin.sparkline_in_7d.price.length > 20) {
                const pred = runEnhancedPrediction(coin.sparkline_in_7d.price, "24h");
                setPredictions((p) => ({ ...p, [coin.id]: pred }));
            }
        });
    }, [coins]);

    const sorted = [...coins]
        .filter((c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.symbol.toLowerCase().includes(search.toLowerCase()))
        .sort((a, b) => {
            const va = a[sortBy] as number || 0;
            const vb = b[sortBy] as number || 0;
            return sortDir === "asc" ? va - vb : vb - va;
        });

    const handleSort = (key: keyof CoinMarket) => {
        if (sortBy === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
        else { setSortBy(key); setSortDir("desc"); }
    };

    const gainers = [...coins]
        .sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h)
        .slice(0, 3);

    return (
        <div style={{ background: "#0b1326", minHeight: "100vh" }}>
            <Navbar />
            <Ticker />
            <Sidebar />

            <main className="ml-64 pt-24 p-10 min-h-screen">
                {/* Header */}
                <header className="flex justify-between items-end mb-10">
                    <div>
                        <h1 className="text-4xl font-bold tracking-tighter mb-2" style={{ color: "#4edea3" }}>
                            Institutional Intelligence
                        </h1>
                        <p className="text-sm leading-relaxed" style={{ color: "#c6c6cd" }}>
                            System status: All AI nodes operational. Monitoring {coins.length} assets across 42 global exchanges.
                        </p>
                    </div>
                    {global && (
                        <div className="text-right">
                            <div className="text-[10px] uppercase tracking-widest font-mono mb-1" style={{ color: "#adc6ff" }}>
                                Global Market Cap
                            </div>
                            <div className="text-3xl font-bold font-mono" style={{ color: "#4edea3" }}>
                                {fmt(global.total_market_cap?.usd || 0)}
                            </div>
                            <div
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full mt-1"
                                style={{ background: "rgba(78,222,163,0.1)" }}
                            >
                                <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#4edea3" }} />
                                <span className="text-[10px] font-bold" style={{ color: "#4edea3" }}>
                                    BTC DOMINANCE: {global.market_cap_percentage?.btc?.toFixed(1)}%
                                </span>
                            </div>
                        </div>
                    )}
                </header>

                {/* Summary Widgets */}
                <section className="grid grid-cols-12 gap-6 mb-12">
                    {/* Fear & Greed */}
                    <div className="col-span-3 p-6 rounded-lg relative overflow-hidden" style={{ background: "#131b2e" }}>
                        <h3 className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "#909097" }}>Sentiment Index</h3>
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-4xl font-bold" style={{ color: "#4edea3" }}>65</div>
                                <div className="text-[10px] uppercase font-bold tracking-widest" style={{ color: "#e9c349" }}>Greed Phase</div>
                            </div>
                            <div
                                className="h-16 w-16 rounded-full border-4"
                                style={{ borderColor: "#2d3449", borderTopColor: "#4edea3", transform: "rotate(-45deg)" }}
                            />
                        </div>
                    </div>
                    {/* BTC Dominance */}
                    <div className="col-span-3 p-6 rounded-lg" style={{ background: "#131b2e" }}>
                        <h3 className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "#909097" }}>BTC Dominance</h3>
                        <div className="flex items-end gap-2">
                            <div className="text-4xl font-bold" style={{ color: "#dae2fd" }}>
                                {global ? `${global.market_cap_percentage?.btc?.toFixed(1)}%` : "54.2%"}
                            </div>
                            <div className="text-xs mb-1" style={{ color: "#4edea3" }}>+0.4%</div>
                        </div>
                        <div className="w-full h-1 mt-4 rounded-full" style={{ background: "#2d3449" }}>
                            <div className="h-full rounded-full" style={{ width: `${global?.market_cap_percentage?.btc || 54}%`, background: "#4edea3" }} />
                        </div>
                    </div>
                    {/* Gainers */}
                    <div className="col-span-6 p-6 rounded-lg" style={{ background: "#131b2e" }}>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xs font-bold uppercase tracking-widest" style={{ color: "#909097" }}>Market Movers (24h)</h3>
                            <span className="text-[10px] font-bold" style={{ color: "#4edea3", borderBottom: "1px solid #4edea3" }}>GAINERS</span>
                        </div>
                        <div className="flex gap-4">
                            {gainers.map((c) => (
                                <Link key={c.id} href={`/coin/${c.id}`} className="flex-1">
                                    <div
                                        className="p-3 rounded-sm flex justify-between items-center transition-all hover:opacity-80"
                                        style={{ background: "#222a3d", borderLeft: "2px solid #4edea3" }}
                                    >
                                        <div>
                                            <div className="text-[10px] font-bold" style={{ color: "#dae2fd" }}>{c.symbol.toUpperCase()}</div>
                                            <div className="text-xs font-mono" style={{ color: "#909097" }}>{fmtPrice(c.current_price)}</div>
                                        </div>
                                        <div className="font-bold text-sm" style={{ color: "#4edea3" }}>
                                            +{c.price_change_percentage_24h?.toFixed(1)}%
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>

                {/* AI Prediction Cards */}
                <section className="mb-12">
                    <div className="flex items-center gap-4 mb-6">
                        <h2 className="text-lg font-bold" style={{ color: "#e9c349" }}>AI Prediction Engine</h2>
                        <div className="h-px flex-1" style={{ background: "rgba(69,70,77,0.2)" }} />
                        <span className="text-[10px] font-mono uppercase" style={{ color: "#c6c6cd" }}>
                            Updates every 1h candle close
                        </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                        {coins.filter((c) => FEATURED.includes(c.id)).map((coin) => {
                            const pred = predictions[coin.id];
                            const isUp = pred?.direction === "UP";
                            const isDown = pred?.direction === "DOWN";
                            const dirColor = isUp ? "#4edea3" : isDown ? "#ffb4ab" : "#e9c349";
                            const confLabel = pred?.confidence >= 70 ? "High Conf" : pred?.confidence >= 50 ? "Med Conf" : "Low Conf";
                            const borderColor = pred?.confidence >= 70 ? "#4edea3" : pred?.confidence >= 50 ? "#e9c349" : "#ffb4ab";

                            return (
                                <Link key={coin.id} href={`/coin/${coin.id}`}>
                                    <motion.div
                                        className="glass-card p-5 rounded-lg flex flex-col justify-between cursor-pointer transition-all hover:opacity-90"
                                        style={{ height: 192, borderTop: `2px solid ${borderColor}` }}
                                        whileHover={{ y: -3, scale: 1.02 }}
                                    >
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <div className="text-[10px] font-bold uppercase mb-1" style={{ color: "#909097" }}>{coin.name}</div>
                                                <div className="text-xl font-bold font-mono" style={{ color: "#dae2fd" }}>{coin.symbol.toUpperCase()}</div>
                                            </div>
                                            <div className="flex flex-col gap-1 items-end">
                                                <span
                                                    className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest"
                                                    style={{ background: `${borderColor}15`, color: borderColor }}
                                                >
                                                    {confLabel}
                                                </span>
                                                {pred?.regime && (
                                                    <span
                                                        className="px-2 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-tighter"
                                                        style={{
                                                            background: pred.regime === "BULL" ? "rgba(78,222,163,0.15)" :
                                                                       pred.regime === "BEAR" ? "rgba(255,180,171,0.15)" :
                                                                       pred.regime === "REVERSAL" ? "rgba(255,200,87,0.15)" : "rgba(233,195,73,0.15)",
                                                            color: pred.regime === "BULL" ? "#4edea3" :
                                                                   pred.regime === "BEAR" ? "#ffb4ab" :
                                                                   pred.regime === "REVERSAL" ? "#ffc857" : "#e9c349"
                                                        }}
                                                    >
                                                        {pred.regime}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-2xl font-bold font-mono" style={{ color: dirColor }}>
                                                {pred ? fmtPrice(pred.targetPrice) : fmtPrice(coin.current_price)}
                                            </div>
                                            <div className="flex items-center justify-between mt-1">
                                                <div className="text-xs" style={{ color: "#909097" }}>
                                                    Forecast: {pred ? `${pred.pctChange >= 0 ? "+" : ""}${pred.pctChange.toFixed(1)}%` : "Loading…"}
                                                </div>
                                                {pred?.sentiment !== undefined && (
                                                    <div 
                                                        className="text-xs font-bold px-1.5 rounded"
                                                        style={{
                                                            background: pred.sentiment > 30 ? "rgba(78,222,163,0.15)" :
                                                                       pred.sentiment < -30 ? "rgba(255,180,171,0.15)" : "rgba(233,195,73,0.15)",
                                                            color: pred.sentiment > 30 ? "#4edea3" :
                                                                   pred.sentiment < -30 ? "#ffb4ab" : "#e9c349"
                                                        }}
                                                    >
                                                        {pred.sentiment > 0 ? "📈" : "📉"} {Math.abs(pred.sentiment).toFixed(0)}
                                                    </div>
                                                )}
                                            </div>
                                            {pred?.warningFlags && pred.warningFlags.length > 0 && (
                                                <div className="text-[9px] mt-1" style={{ color: "#ff9999" }}>
                                                    ⚠️ {pred.warningFlags[0]}
                                                </div>
                                            )}
                                        </div>
                                        {/* Sparkline */}
                                        {coin.sparkline_in_7d?.price && (
                                            <div style={{ height: 32, opacity: 0.6 }}>
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <LineChart data={coin.sparkline_in_7d.price.map((v, i) => ({ i, v }))}>
                                                        <Line type="monotone" dataKey="v" stroke={dirColor} dot={false} strokeWidth={1.5} />
                                                    </LineChart>
                                                </ResponsiveContainer>
                                            </div>
                                        )}
                                    </motion.div>
                                </Link>
                            );
                        })}
                    </div>
                </section>

                {/* Market Table */}
                <section className="rounded-lg overflow-hidden" style={{ background: "#131b2e" }}>
                    <div className="px-6 py-4 flex justify-between items-center" style={{ borderBottom: "1px solid rgba(69,70,77,0.1)" }}>
                        <h3 className="text-sm font-bold uppercase tracking-widest" style={{ color: "#dae2fd" }}>
                            Active Market Intelligence
                        </h3>
                        <div className="flex items-center gap-3">
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Filter assets..."
                                className="px-3 py-1.5 text-xs rounded-sm outline-none"
                                style={{ background: "#222a3d", color: "#c6c6cd", border: "1px solid rgba(69,70,77,0.3)", width: 160 }}
                            />
                            <button className="px-3 py-1 text-[10px] font-bold rounded-sm" style={{ background: "#2d3449", color: "#adc6ff" }}>
                                EXPORT CSV
                            </button>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead style={{ background: "#2d3449" }}>
                                <tr>
                                    {[
                                        { key: "market_cap_rank" as const, label: "#" },
                                        { key: "name" as const, label: "Asset" },
                                        { key: "current_price" as const, label: "Price" },
                                        { key: "price_change_percentage_24h" as const, label: "24h Change" },
                                        { key: "total_volume" as const, label: "Volume" },
                                        { key: "market_cap" as const, label: "Market Cap" },
                                    ].map((col) => (
                                        <th
                                            key={col.key}
                                            className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest cursor-pointer select-none"
                                            style={{ color: sortBy === col.key ? "#4edea3" : "#909097" }}
                                            onClick={() => col.key !== "name" && handleSort(col.key)}
                                        >
                                            {col.label} {sortBy === col.key ? (sortDir === "asc" ? "↑" : "↓") : ""}
                                        </th>
                                    ))}
                                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest" style={{ color: "#909097" }}>
                                        AI Signal
                                    </th>
                                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest" style={{ color: "#909097" }}>
                                        7d Chart
                                    </th>
                                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest" style={{ color: "#909097" }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {(loading ? Array(10).fill(null) : sorted).map((coin, i) => {
                                    if (!coin) {
                                        return (
                                            <tr key={i} style={{ borderBottom: "1px solid rgba(69,70,77,0.1)" }}>
                                                {Array(9).fill(0).map((_, j) => (
                                                    <td key={j} className="px-6 py-4">
                                                        <div className="skeleton h-4 w-16" />
                                                    </td>
                                                ))}
                                            </tr>
                                        );
                                    }
                                    const flash = flashMap[coin.id];
                                    const pct24 = coin.price_change_percentage_24h;
                                    const pred = predictions[coin.id];

                                    return (
                                        <tr
                                            key={coin.id}
                                            className={flash === "up" ? "flash-up" : flash === "down" ? "flash-down" : ""}
                                            style={{ borderBottom: "1px solid rgba(69,70,77,0.1)", transition: "background 0.15s" }}
                                            onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "#222a3d")}
                                            onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "transparent")}
                                        >
                                            <td className="px-6 py-4 text-sm font-mono" style={{ color: "#909097" }}>{coin.market_cap_rank}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    {coin.image && <img src={coin.image} alt={coin.name} width={24} height={24} className="rounded-full" />}
                                                    <div>
                                                        <div className="text-sm font-bold" style={{ color: "#dae2fd" }}>{coin.symbol.toUpperCase()}</div>
                                                        <div className="text-[10px]" style={{ color: "#909097" }}>{coin.name}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 font-mono text-sm" style={{ color: "#dae2fd" }}>
                                                {fmtPrice(coin.current_price)}
                                            </td>
                                            <td className="px-6 py-4 font-mono text-sm" style={{ color: pct24 >= 0 ? "#4edea3" : "#ffb4ab" }}>
                                                {pct24 >= 0 ? "+" : ""}{pct24?.toFixed(2)}%
                                            </td>
                                            <td className="px-6 py-4 font-mono text-sm" style={{ color: "#c6c6cd" }}>
                                                {fmt(coin.total_volume)}
                                            </td>
                                            <td className="px-6 py-4 font-mono text-sm" style={{ color: "#c6c6cd" }}>
                                                {fmt(coin.market_cap)}
                                            </td>
                                            <td className="px-6 py-4">
                                                {pred ? (
                                                    <span
                                                        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase"
                                                        style={{
                                                            background: pred.direction === "UP" ? "rgba(78,222,163,0.1)" : pred.direction === "DOWN" ? "rgba(255,180,171,0.1)" : "rgba(233,195,73,0.1)",
                                                            color: pred.direction === "UP" ? "#4edea3" : pred.direction === "DOWN" ? "#ffb4ab" : "#e9c349",
                                                        }}
                                                    >
                                                        <span className="w-1 h-1 rounded-full" style={{ background: "currentColor" }} />
                                                        {pred.direction === "UP" ? "Bullish" : pred.direction === "DOWN" ? "Bearish" : "Neutral"}
                                                    </span>
                                                ) : (
                                                    <div className="skeleton h-4 w-16" />
                                                )}
                                            </td>
                                            <td className="px-6 py-4 hide-mobile">
                                                {coin.sparkline_in_7d?.price && (
                                                    <div style={{ width: 80, height: 32 }}>
                                                        <ResponsiveContainer width="100%" height="100%">
                                                            <LineChart data={coin.sparkline_in_7d.price.map((v: number, idx: number) => ({ i: idx, v }))}>
                                                                <Line type="monotone" dataKey="v" stroke={pct24 >= 0 ? "#4edea3" : "#ffb4ab"} dot={false} strokeWidth={1.5} />
                                                            </LineChart>
                                                        </ResponsiveContainer>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <Link href={`/coin/${coin.id}`}>
                                                    <button className="text-[10px] font-bold uppercase transition-colors hover:text-[#4edea3]" style={{ color: "#adc6ff" }}>
                                                        View Signal
                                                    </button>
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>

            <footer
                className="ml-64 py-10 px-10 flex justify-between items-center"
                style={{ background: "#0b1326", borderTop: "1px solid rgba(69,70,77,0.15)" }}
            >
                <span className="text-xs" style={{ color: "#c6c6cd" }}>© 2026 CryptoVision AI. Institutional Intelligence Secured.</span>
                <span className="text-xs" style={{ color: "#909097" }}>⚠ Predictions are for informational purposes only. Not financial advice.</span>
            </footer>
        </div>
    );
}
