"use client";
import { useEffect, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import Ticker from "@/components/layout/Ticker";
import PredictionCard from "@/components/prediction/PredictionCard";
import XAIPanel from "@/components/explainability/XAIPanel";
import { getTopCoins, fmtPrice } from "@/lib/api/coingecko";
import { runPrediction, type PredictionResult } from "@/lib/prediction/engine";
import type { CoinMarket } from "@/lib/api/coingecko";

export default function PredictionsPage() {
    const [coins, setCoins] = useState<CoinMarket[]>([]);
    const [selected, setSelected] = useState("bitcoin");
    const [predictions, setPredictions] = useState<Record<string, PredictionResult>>({});
    const [horizons, setHorizons] = useState<Record<string, "1h" | "24h" | "7d" | "30d">>({});

    useEffect(() => {
        getTopCoins(1, 20).then((data) => {
            setCoins(data);
            data.forEach((c) => {
                if (c.sparkline_in_7d?.price && c.sparkline_in_7d.price.length > 5) {
                    const pred = runPrediction(c.sparkline_in_7d.price, "24h");
                    setPredictions((p) => ({ ...p, [c.id]: pred }));
                }
            });
        }).catch(() => { });
    }, []);

    const selectedCoin = coins.find((c) => c.id === selected);
    const selectedPred = predictions[selected] || null;

    return (
        <div style={{ background: "#0b1326", minHeight: "100vh" }}>
            <Navbar />
            <Ticker />
            <Sidebar />
            <main className="ml-64 pt-24 p-10">
                <div className="mb-10">
                    <h1 className="text-3xl font-extrabold tracking-tight mb-2" style={{ color: "#dae2fd" }}>Prediction Engine</h1>
                    <p className="text-sm" style={{ color: "#c6c6cd" }}>
                        Multi-model ensemble predictions across top 20 assets — LSTM + ARIMA + XGBoost + Prophet + TFT
                    </p>
                </div>

                <div className="grid grid-cols-12 gap-8">
                    {/* Coin selector */}
                    <div className="col-span-12 lg:col-span-3">
                        <div className="rounded-lg overflow-hidden" style={{ background: "#131b2e" }}>
                            <div className="px-4 py-3 text-xs font-bold uppercase tracking-widest" style={{ color: "#909097", borderBottom: "1px solid rgba(69,70,77,0.1)" }}>
                                Select Asset
                            </div>
                            <div className="overflow-y-auto" style={{ maxHeight: 500 }}>
                                {coins.map((c) => {
                                    const pred = predictions[c.id];
                                    const isActive = c.id === selected;
                                    const dirColor = pred?.direction === "UP" ? "#4edea3" : pred?.direction === "DOWN" ? "#ffb4ab" : "#e9c349";
                                    return (
                                        <button
                                            key={c.id}
                                            onClick={() => setSelected(c.id)}
                                            className="w-full flex items-center justify-between px-4 py-3 text-left transition-all"
                                            style={{
                                                background: isActive ? "rgba(78,222,163,0.08)" : "transparent",
                                                borderLeft: isActive ? "3px solid #4edea3" : "3px solid transparent",
                                            }}
                                        >
                                            <div className="flex items-center gap-3">
                                                {c.image && <img src={c.image} alt={c.symbol} width={20} height={20} className="rounded-full" />}
                                                <div>
                                                    <div className="text-xs font-bold" style={{ color: "#dae2fd" }}>{c.symbol.toUpperCase()}</div>
                                                    <div className="text-[10px]" style={{ color: "#909097" }}>{fmtPrice(c.current_price)}</div>
                                                </div>
                                            </div>
                                            {pred && (
                                                <div className="text-[10px] font-bold" style={{ color: dirColor }}>
                                                    {pred.direction} {pred.confidence}%
                                                </div>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Prediction detail */}
                    <div className="col-span-12 lg:col-span-9 space-y-6">
                        {selectedCoin && (
                            <div className="flex items-center gap-4 p-6 rounded-lg" style={{ background: "#131b2e" }}>
                                {selectedCoin.image && <img src={selectedCoin.image} alt={selectedCoin.name} width={48} height={48} className="rounded-full" />}
                                <div>
                                    <h2 className="text-2xl font-bold tracking-tight" style={{ color: "#dae2fd" }}>
                                        {selectedCoin.name} <span style={{ color: "#909097" }}>({selectedCoin.symbol.toUpperCase()})</span>
                                    </h2>
                                    <div className="text-sm font-mono" style={{ color: "#c6c6cd" }}>{fmtPrice(selectedCoin.current_price)} USD</div>
                                </div>
                                <div className="ml-auto">
                                    <div
                                        className="px-4 py-2 rounded-sm text-sm font-bold"
                                        style={{
                                            background: "rgba(78,222,163,0.1)",
                                            color: "#4edea3",
                                            border: "1px solid rgba(78,222,163,0.3)",
                                        }}
                                    >
                                        {selectedCoin.price_change_percentage_24h >= 0 ? "+" : ""}{selectedCoin.price_change_percentage_24h?.toFixed(2)}% (24h)
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="grid grid-cols-12 gap-6">
                            <div className="col-span-12 lg:col-span-5">
                                <PredictionCard
                                    prediction={selectedPred}
                                    coinName={selectedCoin?.name || ""}
                                    coinSymbol={selectedCoin?.symbol?.toUpperCase() || ""}
                                    onHorizonChange={(h) => {
                                        if (selectedCoin?.sparkline_in_7d?.price) {
                                            const pred = runPrediction(selectedCoin.sparkline_in_7d.price, h);
                                            setPredictions((p) => ({ ...p, [selected]: pred }));
                                        }
                                        setHorizons((prev) => ({ ...prev, [selected]: h }));
                                    }}
                                />
                            </div>
                            <div className="col-span-12 lg:col-span-7">
                                <XAIPanel prediction={selectedPred} coinName={selectedCoin?.name || ""} />
                            </div>
                        </div>
                    </div>
                </div>
            </main>
            <footer className="ml-64 py-8 px-10 mt-10" style={{ background: "#0b1326", borderTop: "1px solid rgba(69,70,77,0.15)" }}>
                <span className="text-xs" style={{ color: "#909097" }}>⚠ Not financial advice. Predictions are experimental.</span>
            </footer>
        </div>
    );
}
