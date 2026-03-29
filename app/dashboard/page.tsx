"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import Ticker from "@/components/layout/Ticker";
import { fmt, fmtPrice, type CoinMarket } from "@/lib/api/coingecko";
import { runEnhancedPrediction } from "@/lib/prediction/enhanced-engine";
import { LineChart, Line, ResponsiveContainer, Tooltip, Area, AreaChart } from "recharts";

const FEATURED = ["bitcoin", "ethereum", "solana", "cardano", "polkadot"];

// Small motion variants
const fadeUp = {
    hidden:  { opacity: 0, y: 14 },
    visible: { opacity: 1, y: 0 },
};

export default function DashboardPage() {
    const [coins, setCoins]           = useState<CoinMarket[]>([]);
    const [global, setGlobal]         = useState<any>(null);
    const [loading, setLoading]       = useState(true);
    const [sortBy, setSortBy]         = useState<keyof CoinMarket>("market_cap_rank");
    const [sortDir, setSortDir]       = useState<"asc" | "desc">("asc");
    const [search, setSearch]         = useState("");
    const [flashMap, setFlashMap]     = useState<Record<string, "up" | "down">>({});
    const [predictions, setPredictions] = useState<Record<string, any>>({});
    const [searchFocused, setSearchFocused] = useState(false);

    const loadCoins = useCallback(async () => {
        try {
            const [c, g] = await Promise.all([
                fetch("/api/markets?page=1&per_page=50").then((r) => r.json()),
                fetch("/api/global").then((r) => r.json()),
            ]);
            const coinsArr = Array.isArray(c) ? c : [];
            setCoins((prev) => {
                const newFlash: Record<string, "up" | "down"> = {};
                coinsArr.forEach((coin: CoinMarket) => {
                    const old = prev.find((p) => p.id === coin.id);
                    if (old && old.current_price !== coin.current_price) {
                        newFlash[coin.id] = coin.current_price > old.current_price ? "up" : "down";
                    }
                });
                if (Object.keys(newFlash).length > 0) {
                    setFlashMap(newFlash);
                    setTimeout(() => setFlashMap({}), 700);
                }
                return coinsArr;
            });
            setGlobal(g?.data || {});
        } catch (e) {
            console.error(e);
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        loadCoins();
        const interval = setInterval(loadCoins, 1000);
        return () => clearInterval(interval);
    }, [loadCoins]);

    useEffect(() => {
        if (!coins.length) return;
        coins.filter((c) => FEATURED.includes(c.id)).forEach((coin) => {
            if (coin.sparkline_in_7d?.price && coin.sparkline_in_7d.price.length > 20) {
                const pred = runEnhancedPrediction(coin.sparkline_in_7d.price, "24h");
                setPredictions((p) => ({ ...p, [coin.id]: pred }));
            }
        });
    }, [coins]);

    const sorted = [...coins]
        .filter((c) =>
            c.name.toLowerCase().includes(search.toLowerCase()) ||
            c.symbol.toLowerCase().includes(search.toLowerCase())
        )
        .sort((a, b) => {
            const va = (a[sortBy] as number) || 0;
            const vb = (b[sortBy] as number) || 0;
            return sortDir === "asc" ? va - vb : vb - va;
        });

    const handleSort = (key: keyof CoinMarket) => {
        if (sortBy === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
        else { setSortBy(key); setSortDir("desc"); }
    };

    const gainers = [...coins]
        .sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h)
        .slice(0, 3);

    const losers = [...coins]
        .sort((a, b) => a.price_change_percentage_24h - b.price_change_percentage_24h)
        .slice(0, 3);

    return (
        <div style={{ background: "var(--surface-base)", minHeight: "100vh" }}>
            <Navbar />
            {/* ticker is at top-14; sidebar is at top-14 */}
            <Ticker />
            <Sidebar />

            <main
                className="min-h-screen"
                style={{ marginLeft: 240, paddingTop: "90px", paddingBottom: 40 }}
            >
                <div className="px-8">

                    {/* ---- PAGE HEADER ---- */}
                    <motion.header
                        className="flex justify-between items-end mb-8"
                        initial="hidden" animate="visible"
                        variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
                    >
                        <motion.div variants={fadeUp}>
                            <div className="flex items-center gap-3 mb-2">
                                <div
                                    className="w-8 h-8 rounded-xl flex items-center justify-center"
                                    style={{
                                        background: "linear-gradient(135deg, rgba(0,229,160,0.15), rgba(0,229,160,0.05))",
                                        border: "1px solid rgba(0,229,160,0.2)",
                                    }}
                                >
                                    <span className="material-symbols-outlined" style={{ fontSize: 18, color: "#00e5a0", fontVariationSettings: "'FILL' 1" }}>
                                        grid_view
                                    </span>
                                </div>
                                <h1 className="text-2xl font-bold tracking-tight gradient-primary">
                                    Institutional Intelligence
                                </h1>
                            </div>
                            <p className="text-xs" style={{ color: "var(--text-muted)", paddingLeft: "44px" }}>
                                All AI nodes operational · Monitoring{" "}
                                <span style={{ color: "#00e5a0" }}>{coins.length}</span> assets across 42 global exchanges
                            </p>
                        </motion.div>

                        {global && (
                            <motion.div variants={fadeUp} className="text-right">
                                <div
                                    className="glass-card rounded-xl p-4 text-right"
                                    style={{ minWidth: 200 }}
                                >
                                    <div className="text-[9px] uppercase tracking-widest font-bold mb-1" style={{ color: "var(--text-muted)" }}>
                                        Global Market Cap
                                    </div>
                                    <div className="text-2xl font-bold font-mono gradient-primary">
                                        {fmt(global.total_market_cap?.usd || 0)}
                                    </div>
                                    <div className="flex items-center justify-end gap-1.5 mt-2">
                                        <span className="live-dot" style={{ width: 5, height: 5 }} />
                                        <span className="text-[9px] font-bold font-mono" style={{ color: "#00e5a0" }}>
                                            BTC DOM: {global.market_cap_percentage?.btc?.toFixed(1)}%
                                        </span>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </motion.header>

                    {/* ---- SUMMARY WIDGETS ---- */}
                    <section className="grid grid-cols-12 gap-4 mb-8">

                        {/* Sentiment */}
                        <motion.div
                            className="col-span-12 md:col-span-3 glass-card rounded-2xl p-5 relative overflow-hidden"
                            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.15 }}
                        >
                            <div className="absolute inset-0 pointer-events-none" style={{
                                background: "radial-gradient(circle at 80% 20%, rgba(0,229,160,0.06), transparent 60%)"
                            }} />
                            <div className="text-[9px] font-bold uppercase tracking-widest mb-4" style={{ color: "var(--text-muted)" }}>
                                Sentiment Index
                            </div>
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="text-4xl font-extrabold font-mono" style={{ color: "#00e5a0", textShadow: "0 0 20px rgba(0,229,160,0.3)" }}>
                                        65
                                    </div>
                                    <div className="badge badge-gold mt-2">Greed Phase</div>
                                </div>
                                {/* Gauge */}
                                <div className="relative" style={{ width: 56, height: 56 }}>
                                    <svg viewBox="0 0 56 56" className="rotate-[-90deg]">
                                        <circle cx="28" cy="28" r="22" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="5" />
                                        <circle cx="28" cy="28" r="22" fill="none"
                                            stroke="url(#gaugeGrad)" strokeWidth="5"
                                            strokeDasharray={`${(65 / 100) * 138} 138`}
                                            strokeLinecap="round"
                                        />
                                        <defs>
                                            <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                                <stop offset="0%" stopColor="#00e5a0" />
                                                <stop offset="100%" stopColor="#f4c430" />
                                            </linearGradient>
                                        </defs>
                                    </svg>
                                </div>
                            </div>
                        </motion.div>

                        {/* BTC Dominance */}
                        <motion.div
                            className="col-span-12 md:col-span-3 glass-card rounded-2xl p-5 relative overflow-hidden"
                            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                        >
                            <div className="absolute inset-0 pointer-events-none" style={{
                                background: "radial-gradient(circle at 80% 20%, rgba(124,107,254,0.05), transparent 60%)"
                            }} />
                            <div className="text-[9px] font-bold uppercase tracking-widest mb-4" style={{ color: "var(--text-muted)" }}>
                                BTC Dominance
                            </div>
                            <div className="text-4xl font-extrabold font-mono mb-1" style={{ color: "var(--text-primary)" }}>
                                {global ? `${global.market_cap_percentage?.btc?.toFixed(1)}%` : "54.2%"}
                            </div>
                            <div className="text-xs font-bold mb-4" style={{ color: "#00e5a0" }}>+0.4% today</div>
                            <div className="progress-bar">
                                <div
                                    className="progress-fill"
                                    style={{
                                        width: `${global?.market_cap_percentage?.btc || 54}%`,
                                        background: "linear-gradient(90deg, #7c6bfe55, #00e5a0)",
                                    }}
                                />
                            </div>
                        </motion.div>

                        {/* Market Movers */}
                        <motion.div
                            className="col-span-12 md:col-span-6 glass-card rounded-2xl p-5"
                            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.25 }}
                        >
                            <div className="flex justify-between items-center mb-4">
                                <div className="text-[9px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
                                    Market Movers (24h)
                                </div>
                                <div className="flex gap-2">
                                    <div className="badge badge-green">Gainers</div>
                                    <div className="badge badge-red">Losers</div>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-2">
                                    {gainers.map((c) => (
                                        <Link key={c.id} href={`/coin/${c.id}`}>
                                            <div
                                                className="flex justify-between items-center px-3 py-2 rounded-lg transition-all cursor-pointer"
                                                style={{
                                                    background: "rgba(0,229,160,0.05)",
                                                    border: "1px solid rgba(0,229,160,0.1)",
                                                }}
                                                onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(0,229,160,0.08)")}
                                                onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(0,229,160,0.05)")}
                                            >
                                                <div className="flex items-center gap-2">
                                                    {c.image && <img src={c.image} width={18} height={18} className="rounded-full" alt={c.name} />}
                                                    <div>
                                                        <div className="text-[10px] font-bold" style={{ color: "var(--text-primary)" }}>{c.symbol.toUpperCase()}</div>
                                                        <div className="text-[9px] font-mono" style={{ color: "var(--text-muted)" }}>{fmtPrice(c.current_price)}</div>
                                                    </div>
                                                </div>
                                                <div className="text-xs font-bold font-mono" style={{ color: "#00e5a0" }}>
                                                    +{c.price_change_percentage_24h?.toFixed(1)}%
                                                </div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                                <div className="space-y-2">
                                    {losers.map((c) => (
                                        <Link key={c.id} href={`/coin/${c.id}`}>
                                            <div
                                                className="flex justify-between items-center px-3 py-2 rounded-lg transition-all cursor-pointer"
                                                style={{
                                                    background: "rgba(255,123,123,0.04)",
                                                    border: "1px solid rgba(255,123,123,0.1)",
                                                }}
                                                onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(255,123,123,0.07)")}
                                                onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(255,123,123,0.04)")}
                                            >
                                                <div className="flex items-center gap-2">
                                                    {c.image && <img src={c.image} width={18} height={18} className="rounded-full" alt={c.name} />}
                                                    <div>
                                                        <div className="text-[10px] font-bold" style={{ color: "var(--text-primary)" }}>{c.symbol.toUpperCase()}</div>
                                                        <div className="text-[9px] font-mono" style={{ color: "var(--text-muted)" }}>{fmtPrice(c.current_price)}</div>
                                                    </div>
                                                </div>
                                                <div className="text-xs font-bold font-mono" style={{ color: "#ff7b7b" }}>
                                                    {c.price_change_percentage_24h?.toFixed(1)}%
                                                </div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </section>

                    {/* ---- AI PREDICTION ENGINE ---- */}
                    <section className="mb-8">
                        <div className="flex items-center gap-4 mb-5">
                            <div className="flex items-center gap-2.5">
                                <span className="material-symbols-outlined" style={{ fontSize: 18, color: "#f4c430", fontVariationSettings: "'FILL' 1" }}>
                                    psychology
                                </span>
                                <span className="text-sm font-bold" style={{ color: "#f4c430" }}>
                                    AI Prediction Engine
                                </span>
                            </div>
                            <div className="h-px flex-1" style={{ background: "rgba(255,255,255,0.05)" }} />
                            <div className="flex items-center gap-1.5">
                                <span className="live-dot" style={{ width: 5, height: 5 }} />
                                <span className="text-[9px] font-mono uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
                                    Updates on 1h candle close
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                            {coins.filter((c) => FEATURED.includes(c.id)).map((coin, i) => {
                                const pred = predictions[coin.id];
                                const isUp   = pred?.direction === "UP";
                                const isDown = pred?.direction === "DOWN";
                                const dirColor    = isUp ? "#00e5a0" : isDown ? "#ff7b7b" : "#f4c430";
                                const confLabel   = pred?.confidence >= 70 ? "High Conf" : pred?.confidence >= 50 ? "Med Conf" : "Low Conf";
                                const borderColor = pred?.confidence >= 70 ? "rgba(0,229,160,0.25)" : pred?.confidence >= 50 ? "rgba(244,196,48,0.25)" : "rgba(255,123,123,0.25)";
                                const bgColor     = isUp ? "rgba(0,229,160,0.06)" : isDown ? "rgba(255,123,123,0.06)" : "rgba(244,196,48,0.06)";

                                return (
                                    <Link key={coin.id} href={`/coin/${coin.id}`}>
                                        <motion.div
                                            className="rounded-2xl p-5 flex flex-col cursor-pointer relative overflow-hidden"
                                            style={{
                                                background: `linear-gradient(145deg, ${bgColor}, rgba(13,26,52,0.8))`,
                                                backdropFilter: "blur(20px)",
                                                WebkitBackdropFilter: "blur(20px)",
                                                border: `1px solid ${borderColor}`,
                                                height: 195,
                                            }}
                                            initial={{ opacity: 0, y: 14 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.1 + i * 0.08 }}
                                            whileHover={{ y: -3, scale: 1.015 }}
                                        >
                                            {/* Top glow accent */}
                                            <div
                                                className="absolute top-0 left-0 right-0 h-[2px]"
                                                style={{ background: `linear-gradient(90deg, ${dirColor}, transparent)` }}
                                            />

                                            <div className="flex justify-between items-start mb-3">
                                                <div>
                                                    <div className="text-[9px] font-bold uppercase tracking-widest mb-1" style={{ color: "var(--text-muted)" }}>
                                                        {coin.name}
                                                    </div>
                                                    <div className="text-xl font-bold font-mono" style={{ color: "var(--text-primary)" }}>
                                                        {coin.symbol.toUpperCase()}
                                                    </div>
                                                </div>
                                                <div className="flex flex-col gap-1 items-end">
                                                    <div
                                                        className="text-[8px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full"
                                                        style={{
                                                            background: pred?.confidence >= 70
                                                                ? "rgba(0,229,160,0.1)"
                                                                : pred?.confidence >= 50
                                                                ? "rgba(244,196,48,0.1)"
                                                                : "rgba(255,123,123,0.1)",
                                                            color: pred?.confidence >= 70 ? "#00e5a0" : pred?.confidence >= 50 ? "#f4c430" : "#ff7b7b",
                                                            border: `1px solid ${borderColor}`,
                                                        }}
                                                    >
                                                        {confLabel}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex-1">
                                                <div className="text-lg font-bold font-mono mb-0.5" style={{ color: dirColor }}>
                                                    {pred ? fmtPrice(pred.targetPrice) : fmtPrice(coin.current_price)}
                                                </div>
                                                <div className="text-[9px]" style={{ color: "var(--text-muted)" }}>
                                                    {pred
                                                        ? `${pred.pctChange >= 0 ? "▲" : "▼"} ${Math.abs(pred.pctChange).toFixed(1)}% forecast`
                                                        : "Loading…"}
                                                </div>
                                            </div>

                                            {/* Sparkline */}
                                            {coin.sparkline_in_7d?.price && (
                                                <div style={{ height: 36, marginTop: "auto", opacity: 0.7 }}>
                                                    <ResponsiveContainer width="100%" height="100%">
                                                        <AreaChart data={coin.sparkline_in_7d.price.map((v, i) => ({ i, v }))}>
                                                            <defs>
                                                                <linearGradient id={`spk-${coin.id}`} x1="0" y1="0" x2="0" y2="1">
                                                                    <stop offset="0%" stopColor={dirColor} stopOpacity={0.3} />
                                                                    <stop offset="100%" stopColor={dirColor} stopOpacity={0} />
                                                                </linearGradient>
                                                            </defs>
                                                            <Area
                                                                type="monotone" dataKey="v"
                                                                stroke={dirColor} strokeWidth={1.5}
                                                                fill={`url(#spk-${coin.id})`} dot={false}
                                                            />
                                                        </AreaChart>
                                                    </ResponsiveContainer>
                                                </div>
                                            )}
                                        </motion.div>
                                    </Link>
                                );
                            })}
                        </div>
                    </section>

                    {/* ---- MARKET TABLE ---- */}
                    <section className="glass-card rounded-2xl overflow-hidden">
                        {/* Table header */}
                        <div
                            className="px-6 py-4 flex justify-between items-center"
                            style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
                        >
                            <div className="flex items-center gap-3">
                                <span className="material-symbols-outlined" style={{ fontSize: 18, color: "#7c6bfe" }}>
                                    table_chart
                                </span>
                                <span className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
                                    Active Market Intelligence
                                </span>
                                <div className="badge badge-accent">{coins.length} Assets</div>
                            </div>
                            <div className="flex items-center gap-2">
                                {/* Search */}
                                <div
                                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
                                    style={{
                                        background: searchFocused ? "rgba(0,229,160,0.05)" : "rgba(255,255,255,0.04)",
                                        border: searchFocused ? "1px solid rgba(0,229,160,0.25)" : "1px solid rgba(255,255,255,0.07)",
                                        transition: "all 0.2s",
                                    }}
                                >
                                    <span className="material-symbols-outlined" style={{ fontSize: 14, color: searchFocused ? "#00e5a0" : "var(--text-muted)" }}>
                                        search
                                    </span>
                                    <input
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Filter assets…"
                                        className="bg-transparent border-none outline-none text-xs"
                                        style={{ color: "var(--text-primary)", width: 140 }}
                                        onFocus={() => setSearchFocused(true)}
                                        onBlur={() => setSearchFocused(false)}
                                    />
                                </div>
                                <button
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all"
                                    style={{
                                        background: "rgba(255,255,255,0.04)",
                                        border: "1px solid rgba(255,255,255,0.07)",
                                        color: "var(--text-secondary)",
                                    }}
                                    onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.07)")}
                                    onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)")}
                                >
                                    <span className="material-symbols-outlined" style={{ fontSize: 13 }}>download</span>
                                    Export CSV
                                </button>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        {[
                                            { key: "market_cap_rank" as const, label: "#" },
                                            { key: "name"            as const, label: "Asset" },
                                            { key: "current_price"   as const, label: "Price" },
                                            { key: "price_change_percentage_24h" as const, label: "24h Change" },
                                            { key: "total_volume"    as const, label: "Volume" },
                                            { key: "market_cap"      as const, label: "Market Cap" },
                                        ].map((col) => (
                                            <th
                                                key={col.key}
                                                className={sortBy === col.key ? "sorted" : ""}
                                                onClick={() => col.key !== "name" && handleSort(col.key)}
                                            >
                                                {col.label}{" "}
                                                {sortBy === col.key && (
                                                    <span style={{ color: "#00e5a0" }}>
                                                        {sortDir === "asc" ? "↑" : "↓"}
                                                    </span>
                                                )}
                                            </th>
                                        ))}
                                        <th>AI Signal</th>
                                        <th className="hide-mobile">7d Chart</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(loading ? Array(12).fill(null) : sorted).map((coin, i) => {
                                        if (!coin) {
                                            return (
                                                <tr key={i}>
                                                    {Array(9).fill(0).map((_, j) => (
                                                        <td key={j}>
                                                            <div className="skeleton h-4 w-20" />
                                                        </td>
                                                    ))}
                                                </tr>
                                            );
                                        }

                                        const flash = flashMap[coin.id];
                                        const pct24 = coin.price_change_percentage_24h;
                                        const pred  = predictions[coin.id];
                                        const isUp  = pct24 >= 0;

                                        return (
                                            <tr
                                                key={coin.id}
                                                className={flash === "up" ? "flash-up" : flash === "down" ? "flash-down" : ""}
                                            >
                                                {/* Rank */}
                                                <td>
                                                    <span className="text-xs font-mono" style={{ color: "var(--text-faint)" }}>
                                                        {coin.market_cap_rank}
                                                    </span>
                                                </td>

                                                {/* Asset */}
                                                <td>
                                                    <div className="flex items-center gap-3">
                                                        {coin.image && (
                                                            <img
                                                                src={coin.image}
                                                                alt={coin.name}
                                                                width={28} height={28}
                                                                className="rounded-full"
                                                                style={{ border: "1px solid rgba(255,255,255,0.08)" }}
                                                            />
                                                        )}
                                                        <div>
                                                            <div className="text-xs font-bold" style={{ color: "var(--text-primary)" }}>
                                                                {coin.symbol.toUpperCase()}
                                                            </div>
                                                            <div className="text-[9px]" style={{ color: "var(--text-muted)" }}>
                                                                {coin.name}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Price */}
                                                <td>
                                                    <span className="text-xs font-mono font-semibold" style={{ color: "var(--text-primary)" }}>
                                                        {fmtPrice(coin.current_price)}
                                                    </span>
                                                </td>

                                                {/* 24h */}
                                                <td>
                                                    <div
                                                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold font-mono"
                                                        style={{
                                                            background: isUp ? "rgba(0,229,160,0.08)" : "rgba(255,123,123,0.08)",
                                                            color: isUp ? "#00e5a0" : "#ff7b7b",
                                                        }}
                                                    >
                                                        <span style={{ fontSize: 8 }}>{isUp ? "▲" : "▼"}</span>
                                                        {isUp ? "+" : ""}{pct24?.toFixed(2)}%
                                                    </div>
                                                </td>

                                                {/* Volume */}
                                                <td>
                                                    <span className="text-xs font-mono" style={{ color: "var(--text-secondary)" }}>
                                                        {fmt(coin.total_volume)}
                                                    </span>
                                                </td>

                                                {/* Market Cap */}
                                                <td>
                                                    <span className="text-xs font-mono" style={{ color: "var(--text-secondary)" }}>
                                                        {fmt(coin.market_cap)}
                                                    </span>
                                                </td>

                                                {/* AI Signal */}
                                                <td>
                                                    {pred ? (
                                                        <div
                                                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wide"
                                                            style={{
                                                                background:
                                                                    pred.direction === "UP" ? "rgba(0,229,160,0.08)" :
                                                                    pred.direction === "DOWN" ? "rgba(255,123,123,0.08)" :
                                                                    "rgba(244,196,48,0.08)",
                                                                color:
                                                                    pred.direction === "UP" ? "#00e5a0" :
                                                                    pred.direction === "DOWN" ? "#ff7b7b" : "#f4c430",
                                                                border:
                                                                    pred.direction === "UP" ? "1px solid rgba(0,229,160,0.2)" :
                                                                    pred.direction === "DOWN" ? "1px solid rgba(255,123,123,0.2)" :
                                                                    "1px solid rgba(244,196,48,0.2)",
                                                            }}
                                                        >
                                                            <span
                                                                className="w-1 h-1 rounded-full"
                                                                style={{
                                                                    background: pred.direction === "UP" ? "#00e5a0" : pred.direction === "DOWN" ? "#ff7b7b" : "#f4c430",
                                                                    boxShadow: `0 0 4px currentColor`,
                                                                }}
                                                            />
                                                            {pred.direction === "UP" ? "Bullish" : pred.direction === "DOWN" ? "Bearish" : "Neutral"}
                                                        </div>
                                                    ) : (
                                                        <div className="skeleton h-5 w-16 rounded-full" />
                                                    )}
                                                </td>

                                                {/* Sparkline */}
                                                <td className="hide-mobile">
                                                    {coin.sparkline_in_7d?.price && (
                                                        <div style={{ width: 80, height: 36 }}>
                                                            <ResponsiveContainer width="100%" height="100%">
                                                                <AreaChart data={coin.sparkline_in_7d.price.map((v: number, idx: number) => ({ i: idx, v }))}>
                                                                    <defs>
                                                                        <linearGradient id={`g-${coin.id}`} x1="0" y1="0" x2="0" y2="1">
                                                                            <stop offset="0%" stopColor={pct24 >= 0 ? "#00e5a0" : "#ff7b7b"} stopOpacity={0.25} />
                                                                            <stop offset="100%" stopColor={pct24 >= 0 ? "#00e5a0" : "#ff7b7b"} stopOpacity={0} />
                                                                        </linearGradient>
                                                                    </defs>
                                                                    <Area type="monotone" dataKey="v"
                                                                        stroke={pct24 >= 0 ? "#00e5a0" : "#ff7b7b"}
                                                                        fill={`url(#g-${coin.id})`}
                                                                        dot={false} strokeWidth={1.5} />
                                                                </AreaChart>
                                                            </ResponsiveContainer>
                                                        </div>
                                                    )}
                                                </td>

                                                {/* Action */}
                                                <td>
                                                    <Link href={`/coin/${coin.id}`}>
                                                        <button
                                                            className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition-all"
                                                            style={{
                                                                background: "rgba(0,229,160,0.06)",
                                                                color: "#00e5a0",
                                                                border: "1px solid rgba(0,229,160,0.15)",
                                                            }}
                                                            onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(0,229,160,0.12)")}
                                                            onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(0,229,160,0.06)")}
                                                        >
                                                            View
                                                            <span className="material-symbols-outlined" style={{ fontSize: 12 }}>
                                                                arrow_forward
                                                            </span>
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
                </div>

                {/* Footer */}
                <footer
                    className="mx-8 mt-8 py-4 px-6 rounded-xl flex justify-between items-center"
                    style={{
                        background: "rgba(255,255,255,0.02)",
                        border: "1px solid rgba(255,255,255,0.04)",
                    }}
                >
                    <span className="text-[10px]" style={{ color: "var(--text-faint)" }}>
                        © 2026 CryptoVision AI · Institutional Intelligence Secured
                    </span>
                    <span className="text-[10px]" style={{ color: "var(--text-faint)" }}>
                        ⚠ Predictions are for informational purposes only — not financial advice
                    </span>
                </footer>
            </main>
        </div>
    );
}
