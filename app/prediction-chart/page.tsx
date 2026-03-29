"use client";
import { useEffect, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import Ticker from "@/components/layout/Ticker";
import CandlestickChart from "@/components/charts/CandlestickChart";
import PredictionCard from "@/components/prediction/PredictionCard";
import { fmtPrice, fmt } from "@/lib/api/coingecko";
import { runPrediction, type PredictionResult } from "@/lib/prediction/engine";
import { runEnhancedPrediction, type EnhancedPredictionResult } from "@/lib/prediction/enhanced-engine";
import { motion } from "framer-motion";

interface Coin {
    id: string;
    name: string;
    symbol: string;
    image: string;
}

interface OHLCVPoint {
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
}

export default function PredictionChartPage() {
    const [coins, setCoins] = useState<Coin[]>([]);
    const [selected, setSelected] = useState("bitcoin");
    const [horizon, setHorizon] = useState<"1h" | "24h" | "7d" | "30d">("24h");
    const [days, setDays] = useState(30);
    const [ohlcv, setOhlcv] = useState<OHLCVPoint[]>([]);
    const [prediction, setPrediction] = useState<EnhancedPredictionResult | null>(null);
    const [basicPrediction, setBasicPrediction] = useState<PredictionResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [coinDetails, setCoinDetails] = useState<any>(null);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    // Fetch top coins for selector
    useEffect(() => {
        fetch("/api/markets?page=1")
            .then((r) => r.json())
            .then((data) => {
                const mapped = data.map((c: any) => ({
                    id: c.id,
                    name: c.name,
                    symbol: c.symbol,
                    image: c.image,
                }));
                setCoins(mapped);
            })
            .catch(() => { });
    }, []);

    // Fetch chart data and run predictions
    useEffect(() => {
        if (!selected) return;
        setLoading(true);
        
        // Fetch coin details
        fetch(`/api/coin/${selected}`)
            .then((r) => r.json())
            .then(setCoinDetails)
            .catch(() => { });

        // Fetch OHLCV data
        fetch(`/api/ohlc/${selected}?days=${days}`)
            .then((r) => r.json())
            .then((raw: number[][]) => {
                const data = raw.map(([time, open, high, low, close]) => ({
                    time: Math.floor(time / 1000),
                    open,
                    high,
                    low,
                    close,
                }));
                setOhlcv(data);

                const closes = data.map((d) => d.close);
                if (closes.length > 20) {
                    // Run enhanced prediction
                    const enhanced = runEnhancedPrediction(closes, horizon);
                    setPrediction(enhanced);
                    
                    // Also run basic prediction for compatibility
                    const basic = runPrediction(closes, horizon);
                    setBasicPrediction(basic);
                }
                setLoading(false);
            })
            .catch(() => {
                setLoading(false);
            });
    }, [selected, days, horizon]);

    const md = coinDetails?.market_data;
    const price = md?.current_price?.usd;
    const pct24 = md?.price_change_percentage_24h;
    const isUp = pct24 >= 0;
    
    const selectedCoinData = coins.find((c) => c.id === selected);
    const filteredCoins = searchQuery
        ? coins.filter((c) => c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.symbol.toLowerCase().includes(searchQuery.toLowerCase()))
        : coins.slice(0, 10);

    return (
        <div style={{ background: "#0b1326", minHeight: "100vh" }}>
            <Navbar />
            <Ticker />
            <Sidebar />

            <main className="ml-64 pt-24 px-10 pb-20">
                {/* Header */}
                <div className="mb-10">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h1 className="text-4xl font-extrabold tracking-tight mb-2" style={{ color: "#dae2fd" }}>
                                Prediction Chart Analysis
                            </h1>
                            <p className="text-sm" style={{ color: "#c6c6cd" }}>
                                Interactive chart with real-time predictions, regime detection, and sentiment analysis
                            </p>
                        </div>
                    </div>

                    {/* Crypto & Timeframe Controls */}
                    <div className="flex gap-4 flex-wrap items-center">
                        {/* Crypto Selector */}
                        <div className="relative">
                            <button
                                onClick={() => setSearchOpen(!searchOpen)}
                                className="flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all"
                                style={{
                                    background: "#131b2e",
                                    border: searchOpen ? "2px solid #4edea3" : "1px solid rgba(69,70,77,0.3)",
                                    color: "#dae2fd",
                                }}
                            >
                                {selectedCoinData && (
                                    <>
                                        <img
                                            src={selectedCoinData.image}
                                            alt={selectedCoinData.name}
                                            width={20}
                                            height={20}
                                            className="rounded-full"
                                        />
                                        <span className="font-bold">{selectedCoinData.symbol.toUpperCase()}</span>
                                    </>
                                )}
                                <span className="material-symbols-outlined text-sm">expand_more</span>
                            </button>

                            {searchOpen && (
                                <div
                                    className="absolute top-full left-0 mt-2 w-72 rounded-lg z-50 shadow-2xl"
                                    style={{ background: "#131b2e", border: "1px solid rgba(69,70,77,0.3)" }}
                                >
                                    <input
                                        type="text"
                                        placeholder="Search crypto..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full px-4 py-2 bg-transparent border-b border-rgba(69,70,77,0.1) focus:outline-none text-sm"
                                        style={{ color: "#dae2fd", borderBottom: "1px solid rgba(69,70,77,0.1)" }}
                                    />
                                    <div className="max-h-64 overflow-y-auto">
                                        {filteredCoins.map((c) => (
                                            <button
                                                key={c.id}
                                                onClick={() => {
                                                    setSelected(c.id);
                                                    setSearchOpen(false);
                                                    setSearchQuery("");
                                                }}
                                                className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-[#222a3d] transition-colors text-left"
                                            >
                                                <img src={c.image} alt={c.name} width={24} height={24} className="rounded-full" />
                                                <div>
                                                    <div className="text-sm font-bold" style={{ color: "#dae2fd" }}>{c.name}</div>
                                                    <div className="text-xs" style={{ color: "#909097" }}>{c.symbol.toUpperCase()}</div>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Timeframe Selector */}
                        <div className="flex gap-2">
                            {[
                                { d: 1, label: "1D" },
                                { d: 7, label: "7D" },
                                { d: 30, label: "1M" },
                                { d: 90, label: "3M" },
                            ].map((opt) => (
                                <button
                                    key={opt.d}
                                    onClick={() => setDays(opt.d)}
                                    className="px-3 py-1.5 rounded-sm text-xs font-bold uppercase tracking-widest transition-all"
                                    style={{
                                        background: days === opt.d ? "rgba(78,222,163,0.15)" : "#131b2e",
                                        color: days === opt.d ? "#4edea3" : "#909097",
                                        border: days === opt.d ? "1px solid rgba(78,222,163,0.3)" : "1px solid transparent",
                                    }}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>

                        {/* Horizon Selector */}
                        <div className="flex gap-2">
                            {["1h", "24h", "7d", "30d"].map((h) => (
                                <button
                                    key={h}
                                    onClick={() => setHorizon(h as any)}
                                    className="px-3 py-1.5 rounded-sm text-xs font-bold uppercase tracking-widest transition-all"
                                    style={{
                                        background: horizon === h ? "rgba(78,222,163,0.15)" : "#131b2e",
                                        color: horizon === h ? "#4edea3" : "#909097",
                                        border: horizon === h ? "1px solid rgba(78,222,163,0.3)" : "1px solid transparent",
                                    }}
                                >
                                    {h}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Price Header */}
                {coinDetails && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-6 rounded-lg p-6"
                        style={{ background: "#131b2e" }}
                    >
                        <div className="flex justify-between items-start">
                            <div>
                                <div className="text-lg font-bold mb-2" style={{ color: "#909097" }}>Current Price</div>
                                <div className="text-5xl font-extrabold tracking-tighter" style={{ color: "#dae2fd" }}>
                                    {fmtPrice(price || 0)}
                                </div>
                                <div className="flex items-center gap-2 mt-2 text-lg font-bold" style={{ color: isUp ? "#4edea3" : "#ffb4ab" }}>
                                    <span className="material-symbols-outlined">{isUp ? "trending_up" : "trending_down"}</span>
                                    {isUp ? "+" : ""}{pct24?.toFixed(2)}% (24h)
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-6 text-right">
                                <div>
                                    <div className="text-xs uppercase tracking-widest" style={{ color: "#909097" }}>Market Cap</div>
                                    <div className="text-lg font-bold mt-1" style={{ color: "#dae2fd" }}>{fmt(md?.market_cap?.usd || 0)}</div>
                                </div>
                                <div>
                                    <div className="text-xs uppercase tracking-widest" style={{ color: "#909097" }}>24h Volume</div>
                                    <div className="text-lg font-bold mt-1" style={{ color: "#dae2fd" }}>{fmt(md?.total_volume?.usd || 0)}</div>
                                </div>
                                <div>
                                    <div className="text-xs uppercase tracking-widest" style={{ color: "#909097" }}>ATH</div>
                                    <div className="text-lg font-bold mt-1" style={{ color: "#dae2fd" }}>{fmtPrice(md?.ath?.usd || 0)}</div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Chart + Insights Grid */}
                <div className="grid grid-cols-12 gap-8">
                    {/* Chart */}
                    <div className="col-span-12 lg:col-span-8 p-6 rounded-lg" style={{ background: "#131b2e" }}>
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h2 className="text-lg font-bold" style={{ color: "#dae2fd" }}>Price Chart</h2>
                                <p className="text-xs mt-1" style={{ color: "#909097" }}>Historical data with prediction band overlay</p>
                            </div>
                            {loading && (
                                <span className="text-xs px-3 py-1.5 rounded-full" style={{ background: "rgba(78,222,163,0.1)", color: "#4edea3" }}>
                                    ⟳ Loading...
                                </span>
                            )}
                        </div>
                        {ohlcv.length > 0 ? (
                            <CandlestickChart data={ohlcv} prediction={basicPrediction || undefined} height={500} />
                        ) : (
                            <div className="h-[500px] flex items-center justify-center" style={{ background: "#0b1326" }}>
                                <span style={{ color: "#909097" }}>Loading chart data...</span>
                            </div>
                        )}
                    </div>

                    {/* Insights Panel */}
                    <div className="col-span-12 lg:col-span-4 space-y-6">
                        {/* Prediction Card */}
                        {prediction && (
                            <PredictionCard
                                prediction={prediction}
                                coinName={selectedCoinData?.name}
                                coinSymbol={selectedCoinData?.symbol}
                                currentPrice={price}
                            />
                        )}

                        {/* Regime & Sentiment Insights */}
                        {prediction && (
                            <div className="rounded-lg p-6" style={{ background: "#131b2e" }}>
                                <div className="text-sm font-bold uppercase tracking-widest mb-4" style={{ color: "#909097" }}>
                                    📊 Market Insights
                                </div>
                                <div className="space-y-3">
                                    {/* Regime */}
                                    <div className="flex justify-between items-center pb-3 border-b border-rgba(69,70,77,0.1)">
                                        <span style={{ color: "#c6c6cd" }}>Market Regime</span>
                                        <span
                                            className="px-3 py-1 rounded-full text-xs font-bold uppercase"
                                            style={{
                                                background:
                                                    prediction.regime === "BULL"
                                                        ? "rgba(78,222,163,0.15)"
                                                        : prediction.regime === "BEAR"
                                                        ? "rgba(255,180,171,0.15)"
                                                        : prediction.regime === "REVERSAL"
                                                        ? "rgba(255,200,87,0.15)"
                                                        : "rgba(233,195,73,0.15)",
                                                color:
                                                    prediction.regime === "BULL"
                                                        ? "#4edea3"
                                                        : prediction.regime === "BEAR"
                                                        ? "#ffb4ab"
                                                        : prediction.regime === "REVERSAL"
                                                        ? "#ffc857"
                                                        : "#e9c349",
                                            }}
                                        >
                                            {prediction.regime}
                                        </span>
                                    </div>

                                    {/* Volatility */}
                                    <div className="flex justify-between items-center pb-3 border-b border-rgba(69,70,77,0.1)">
                                        <span style={{ color: "#c6c6cd" }}>Volatility</span>
                                        <span
                                            className="px-3 py-1 rounded-full text-xs font-bold uppercase"
                                            style={{
                                                background:
                                                    prediction.volatilityRegime === "EXTREME"
                                                        ? "rgba(255,107,107,0.15)"
                                                        : prediction.volatilityRegime === "HIGH"
                                                        ? "rgba(255,164,77,0.15)"
                                                        : prediction.volatilityRegime === "MEDIUM"
                                                        ? "rgba(233,195,73,0.15)"
                                                        : "rgba(78,222,163,0.15)",
                                                color:
                                                    prediction.volatilityRegime === "EXTREME"
                                                        ? "#ff6b6b"
                                                        : prediction.volatilityRegime === "HIGH"
                                                        ? "#ffa94d"
                                                        : prediction.volatilityRegime === "MEDIUM"
                                                        ? "#e9c349"
                                                        : "#4edea3",
                                            }}
                                        >
                                            {prediction.volatilityRegime}
                                        </span>
                                    </div>

                                    {/* Sentiment */}
                                    <div className="flex justify-between items-center pb-3 border-b border-rgba(69,70,77,0.1)">
                                        <span style={{ color: "#c6c6cd" }}>Sentiment Score</span>
                                        <div
                                            className="px-3 py-1 rounded-full text-xs font-bold"
                                            style={{
                                                background:
                                                    prediction.sentiment > 30
                                                        ? "rgba(78,222,163,0.15)"
                                                        : prediction.sentiment < -30
                                                        ? "rgba(255,180,171,0.15)"
                                                        : "rgba(233,195,73,0.15)",
                                                color:
                                                    prediction.sentiment > 30 ? "#4edea3" : prediction.sentiment < -30 ? "#ffb4ab" : "#e9c349",
                                            }}
                                        >
                                            {prediction.sentiment > 0 ? "📈" : "📉"} {prediction.sentiment.toFixed(0)}
                                        </div>
                                    </div>

                                    {/* Confidence */}
                                    <div className="flex justify-between items-center">
                                        <span style={{ color: "#c6c6cd" }}>Confidence Level</span>
                                        <div className="flex items-center gap-2">
                                            <div className="w-24 h-2 rounded-full" style={{ background: "#222a3d" }}>
                                                <div
                                                    className="h-full rounded-full transition-all"
                                                    style={{
                                                        width: `${prediction.confidence}%`,
                                                        background:
                                                            prediction.confidence >= 70
                                                                ? "#4edea3"
                                                                : prediction.confidence >= 50
                                                                ? "#e9c349"
                                                                : "#ffb4ab",
                                                    }}
                                                />
                                            </div>
                                            <span className="text-xs font-bold" style={{ color: "#dae2fd", minWidth: "35px" }}>
                                                {prediction.confidence}%
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Prediction Target */}
                        {prediction && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="rounded-lg p-6"
                                style={{
                                    background:
                                        prediction.direction === "UP"
                                            ? "rgba(78,222,163,0.08)"
                                            : prediction.direction === "DOWN"
                                            ? "rgba(255,180,171,0.08)"
                                            : "rgba(233,195,73,0.08)",
                                    border:
                                        prediction.direction === "UP"
                                            ? "2px solid rgba(78,222,163,0.3)"
                                            : prediction.direction === "DOWN"
                                            ? "2px solid rgba(255,180,171,0.3)"
                                            : "2px solid rgba(233,195,73,0.3)",
                                }}
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-sm font-bold uppercase tracking-widest" style={{ color: "#909097" }}>
                                        Prediction Target ({horizon})
                                    </span>
                                    <span
                                        className="text-xs font-bold uppercase tracking-tighter px-2 py-1 rounded-full"
                                        style={{
                                            background:
                                                prediction.direction === "UP"
                                                    ? "rgba(78,222,163,0.15)"
                                                    : prediction.direction === "DOWN"
                                                    ? "rgba(255,180,171,0.15)"
                                                    : "rgba(233,195,73,0.15)",
                                            color:
                                                prediction.direction === "UP"
                                                    ? "#4edea3"
                                                    : prediction.direction === "DOWN"
                                                    ? "#ffb4ab"
                                                    : "#e9c349",
                                        }}
                                    >
                                        {prediction.direction}
                                    </span>
                                </div>
                                <div className="text-4xl font-extrabold tracking-tighter mb-2"
                                    style={{
                                        color:
                                            prediction.direction === "UP"
                                                ? "#4edea3"
                                                : prediction.direction === "DOWN"
                                                ? "#ffb4ab"
                                                : "#e9c349",
                                    }}
                                >
                                    {fmtPrice(prediction.targetPrice)}
                                </div>
                                <div className="text-sm mb-4"
                                    style={{
                                        color:
                                            prediction.pctChange >= 0
                                                ? "#4edea3"
                                                : "#ffb4ab",
                                    }}
                                >
                                    {prediction.pctChange >= 0 ? "📈 +" : "📉 "}{prediction.pctChange.toFixed(2)}%
                                </div>
                                <div className="text-xs border-t border-rgba(69,70,77,0.15) pt-3" style={{ color: "#909097" }}>
                                    <div className="mb-1">Expected Range:</div>
                                    <div className="flex justify-between text-xs font-mono" style={{ color: "#dae2fd" }}>
                                        <span>{fmtPrice(prediction.lowerBand)}</span>
                                        <span>–</span>
                                        <span>{fmtPrice(prediction.upperBand)}</span>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* Warning Flags */}
                        {prediction?.warningFlags && prediction.warningFlags.length > 0 && (
                            <div
                                className="rounded-lg p-4"
                                style={{ background: "rgba(255, 107, 107, 0.05)", border: "1px solid rgba(255, 107, 107, 0.2)" }}
                            >
                                <div className="flex items-start gap-3">
                                    <span className="material-symbols-outlined flex-shrink-0 mt-0.5" style={{ fontSize: 20, color: "#ff6b6b" }}>
                                        warning_amber
                                    </span>
                                    <div className="flex-1">
                                        <div className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#ff6b6b" }}>
                                            Risk Alerts
                                        </div>
                                        <ul className="space-y-1">
                                            {prediction.warningFlags.map((flag, i) => (
                                                <li key={i} className="text-xs" style={{ color: "#ff9999" }}>
                                                    • {flag}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
