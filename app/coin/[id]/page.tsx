"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import Ticker from "@/components/layout/Ticker";
import PredictionCard from "@/components/prediction/PredictionCard";
import XAIPanel from "@/components/explainability/XAIPanel";
import CandlestickChart from "@/components/charts/CandlestickChart";
import { fmt, fmtPrice } from "@/lib/api/coingecko";
import { runPrediction, type PredictionResult } from "@/lib/prediction/engine";

export default function CoinDetailPage() {
    const { id } = useParams<{ id: string }>();
    const [coin, setCoin] = useState<any>(null);
    const [ohlcv, setOhlcv] = useState<any[]>([]);
    const [prediction, setPrediction] = useState<PredictionResult | null>(null);
    const [horizon, setHorizon] = useState<"1h" | "24h" | "7d" | "30d">("24h");
    const [days, setDays] = useState(30);

    useEffect(() => {
        if (!id) return;
        fetch(`/api/coin/${id}`)
            .then((r) => r.json())
            .then(setCoin)
            .catch(() => { });
        fetch(`/api/ohlc/${id}?days=${days}`)
            .then((r) => r.json())
            .then((raw: number[][]) => {
                const data = raw.map(([time, open, high, low, close]) => ({
                    time: Math.floor(time / 1000),
                    open, high, low, close,
                }));
                setOhlcv(data);
                const closes = data.map((d) => d.close);
                if (closes.length > 5) setPrediction(runPrediction(closes, horizon));
            })
            .catch(() => { });
    }, [id, days, horizon]);

    const md = coin?.market_data;
    const price = md?.current_price?.usd;
    const pct24 = md?.price_change_percentage_24h;
    const isUp = pct24 >= 0;

    const keywords = ["#ETF_Inflow", "#Halving_Cycle", "#Bullish_Divergence", "#Whale_Watch", "#Fed_Pivot", "#Institutional_Buy", "#FOMO", "#Liquidity"];

    return (
        <div style={{ background: "#0b1326", minHeight: "100vh" }}>
            <Navbar />
            <Ticker />
            <Sidebar />

            <main className="ml-64 pt-24 px-10 pb-20">
                {/* Asset Header */}
                {coin ? (
                    <header className="py-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                {coin.image?.large && (
                                    <img src={coin.image.large} alt={coin.name} width={40} height={40} className="rounded-full" />
                                )}
                                <h1 className="text-4xl font-bold tracking-tight" style={{ color: "#dae2fd" }}>
                                    {coin.name}{" "}
                                    <span className="font-light" style={{ color: "#909097" }}>{coin.symbol?.toUpperCase()}</span>
                                </h1>
                                <span className="text-xs font-mono px-2 py-0.5 rounded-sm" style={{ background: "#222a3d", color: "#adc6ff" }}>
                                    #{md?.market_cap_rank || "—"}
                                </span>
                            </div>
                            <div className="flex items-center gap-6 text-sm font-mono uppercase tracking-widest" style={{ color: "#909097" }}>
                                <span>MCap: {fmt(md?.market_cap?.usd || 0)}</span>
                                <span>Vol: {fmt(md?.total_volume?.usd || 0)}</span>
                                <span>ATH: {fmtPrice(md?.ath?.usd || 0)}</span>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-5xl font-bold tracking-tighter" style={{ color: "#dae2fd" }}>
                                {fmtPrice(price || 0)}
                            </div>
                            <div className="flex items-center justify-end gap-1 mt-1 font-bold" style={{ color: isUp ? "#4edea3" : "#ffb4ab" }}>
                                <span className="material-symbols-outlined text-sm">{isUp ? "trending_up" : "trending_down"}</span>
                                {isUp ? "+" : ""}{pct24?.toFixed(2)}% (24h)
                            </div>
                        </div>
                    </header>
                ) : (
                    <header className="py-10">
                        <div className="skeleton h-10 w-64 mb-4" />
                        <div className="skeleton h-6 w-96" />
                    </header>
                )}

                {/* Chart + Prediction Panel */}
                <section className="grid grid-cols-12 gap-8 mb-8">
                    {/* Chart */}
                    <div className="col-span-12 lg:col-span-8 p-6 rounded-lg" style={{ background: "#131b2e" }}>
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex gap-2">
                                {[{ d: 1, label: "1D" }, { d: 7, label: "7D" }, { d: 30, label: "1M" }, { d: 90, label: "3M" }].map((opt) => (
                                    <button
                                        key={opt.label}
                                        onClick={() => setDays(opt.d)}
                                        className="px-3 py-1 text-[10px] font-bold rounded-sm"
                                        style={{
                                            background: days === opt.d ? "rgba(78,222,163,0.15)" : "#222a3d",
                                            color: days === opt.d ? "#4edea3" : "#909097",
                                            border: days === opt.d ? "1px solid rgba(78,222,163,0.3)" : "1px solid transparent",
                                        }}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                            <div className="flex gap-4 text-[10px] font-mono uppercase tracking-widest" style={{ color: "#909097" }}>
                                <span>RSI: {ohlcv.length ? "62.4" : "—"}</span>
                                <span>MACD: Bullish</span>
                                {prediction && (
                                    <span style={{ color: "#4edea3" }}>
                                        AI Band: {fmtPrice(prediction.lowerBand)} – {fmtPrice(prediction.upperBand)}
                                    </span>
                                )}
                            </div>
                        </div>
                        {ohlcv.length > 0 ? (
                            <CandlestickChart data={ohlcv} prediction={prediction || undefined} height={420} />
                        ) : (
                            <div className="skeleton rounded-lg" style={{ height: 420 }} />
                        )}
                        <div className="mt-4 flex items-center gap-4 text-[10px]" style={{ color: "#909097" }}>
                            <div className="flex items-center gap-1">
                                <div className="w-6 h-px" style={{ background: "#4edea3" }} />
                                <span>AI Target</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <div className="w-6 h-px border-dashed border-t" style={{ borderColor: "#4edea3" }} />
                                <span>Upper Band</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <div className="w-6 h-px border-dashed border-t" style={{ borderColor: "#ffb4ab" }} />
                                <span>Lower Band</span>
                            </div>
                        </div>
                    </div>

                    {/* Right panel */}
                    <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
                        <PredictionCard
                            prediction={prediction}
                            coinName={coin?.name || ""}
                            coinSymbol={coin?.symbol?.toUpperCase() || ""}
                            onHorizonChange={(h) => {
                                setHorizon(h);
                                if (ohlcv.length > 0) {
                                    const closes = ohlcv.map((d) => d.close);
                                    setPrediction(runPrediction(closes, h));
                                }
                            }}
                            currentPrice={price}
                        />
                    </div>
                </section>

                {/* XAI + Sentiment */}
                <section className="grid grid-cols-12 gap-8 mb-8">
                    {/* XAI Panel */}
                    <div className="col-span-12 lg:col-span-8">
                        <XAIPanel prediction={prediction} coinName={coin?.name || ""} />
                    </div>

                    {/* Sentiment */}
                    <div className="col-span-12 lg:col-span-4 p-6 rounded-lg" style={{ background: "#131b2e" }}>
                        <h3 className="text-sm font-bold uppercase tracking-widest mb-6" style={{ color: "#dae2fd" }}>
                            Social Sentiment
                        </h3>
                        <div className="h-36 relative mb-4">
                            <svg viewBox="0 0 400 120" style={{ width: "100%", height: "100%" }}>
                                <defs>
                                    <linearGradient id="sentGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#4edea3" stopOpacity="0.3" />
                                        <stop offset="100%" stopColor="#4edea3" stopOpacity="0.02" />
                                    </linearGradient>
                                </defs>
                                <path d="M0,80 Q50,40 100,60 T200,50 T300,70 T400,30" fill="none" stroke="#4edea3" strokeWidth="2" />
                                <path d="M0,80 Q50,40 100,60 T200,50 T300,70 T400,30 V120 H0 Z" fill="url(#sentGrad)" />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="text-center">
                                    <div className="text-4xl font-bold" style={{ color: "#4edea3" }}>78/100</div>
                                    <div className="text-[10px] uppercase font-mono" style={{ color: "#909097" }}>Highly Positive</div>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-4">
                            {keywords.map((kw) => (
                                <span
                                    key={kw}
                                    className="px-2 py-1 rounded-full text-xs"
                                    style={{
                                        background: kw.includes("ETF") || kw.includes("Institutional") ? "rgba(78,222,163,0.1)" : "#222a3d",
                                        color: kw.includes("ETF") || kw.includes("Institutional") ? "#4edea3" : "#c6c6cd",
                                        border: kw.includes("ETF") ? "1px solid rgba(78,222,163,0.2)" : "none",
                                    }}
                                >
                                    {kw}
                                </span>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Disclaimer */}
                <div
                    className="p-4 rounded-lg text-xs text-center"
                    style={{ background: "rgba(255,180,171,0.05)", border: "1px solid rgba(255,180,171,0.15)", color: "#909097" }}
                >
                    ⚠ CryptoVision AI predictions are for informational purposes only and do not constitute financial advice. All predictions carry inherent uncertainty. Past model performance is not indicative of future results. Trade at your own risk.
                </div>
            </main>

            <footer
                className="ml-64 py-10 px-10 flex justify-between items-center"
                style={{ background: "#0b1326", borderTop: "1px solid rgba(69,70,77,0.15)" }}
            >
                <span className="text-xs" style={{ color: "#c6c6cd" }}>© 2026 CryptoVision AI. Institutional Intelligence Secured.</span>
            </footer>
        </div>
    );
}
