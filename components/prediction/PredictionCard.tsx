"use client";
import { useState } from "react";
import type { PredictionResult } from "@/lib/prediction/engine";
import { fmtPrice } from "@/lib/api/coingecko";

interface Props {
    prediction: PredictionResult | null;
    coinName?: string;
    coinSymbol?: string;
    onHorizonChange?: (h: "1h" | "24h" | "7d" | "30d") => void;
    currentPrice?: number;
}

const horizons = ["1h", "24h", "7d", "30d"] as const;

export default function PredictionCard({ prediction, coinName = "Bitcoin", coinSymbol = "BTC", onHorizonChange, currentPrice }: Props) {
    const [horizon, setHorizon] = useState<"1h" | "24h" | "7d" | "30d">("24h");
    const [expanded, setExpanded] = useState(false);

    const handleHorizon = (h: "1h" | "24h" | "7d" | "30d") => {
        setHorizon(h);
        onHorizonChange?.(h);
    };

    const confClass = !prediction
        ? "conf-med"
        : prediction.confidence >= 70
            ? "conf-high"
            : prediction.confidence >= 50
                ? "conf-med"
                : "conf-low";

    const confBg = !prediction
        ? "rgba(233,195,73,0.1)"
        : prediction.confidence >= 70
            ? "rgba(78,222,163,0.1)"
            : prediction.confidence >= 50
                ? "rgba(233,195,73,0.1)"
                : "rgba(255,180,171,0.1)";

    const confBorder = !prediction
        ? "rgba(233,195,73,0.3)"
        : prediction.confidence >= 70
            ? "rgba(78,222,163,0.3)"
            : prediction.confidence >= 50
                ? "rgba(233,195,73,0.3)"
                : "rgba(255,180,171,0.3)";

    const dirColor = !prediction
        ? "#e9c349"
        : prediction.direction === "UP"
            ? "#4edea3"
            : prediction.direction === "DOWN"
                ? "#ffb4ab"
                : "#e9c349";

    const dirIcon = !prediction
        ? "remove"
        : prediction.direction === "UP"
            ? "trending_up"
            : prediction.direction === "DOWN"
                ? "trending_down"
                : "trending_flat";

    return (
        <div className="glass-card rounded-lg ai-border flex flex-col" style={{ border: "1px solid rgba(69,70,77,0.15)" }}>
            <div className="p-6 flex-1">
                {/* Header */}
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="material-symbols-outlined" style={{ color: "#e9c349", fontSize: 14 }}>bolt</span>
                            <span className="font-mono text-xs tracking-widest uppercase" style={{ color: "#e9c349" }}>
                                AI Prediction Engine
                            </span>
                        </div>
                        <h3 className="text-xl font-bold" style={{ color: "#dae2fd" }}>
                            {coinName} / USD
                        </h3>
                    </div>
                    {prediction && (
                        <div
                            className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-tighter"
                            style={{ background: confBg, color: dirColor, border: `1px solid ${confBorder}` }}
                        >
                            {prediction.direction}
                        </div>
                    )}
                </div>

                {/* Horizon selector */}
                <div className="flex gap-1 mb-6">
                    {horizons.map((h) => (
                        <button
                            key={h}
                            onClick={() => handleHorizon(h)}
                            className="flex-1 py-1.5 text-xs font-bold rounded-sm transition-all uppercase"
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

                {/* Main prediction */}
                {prediction ? (
                    <>
                        <div className="flex items-end gap-4 mb-6">
                            <div className="flex items-center text-5xl font-extrabold tracking-tighter" style={{ color: dirColor }}>
                                {prediction.direction}
                                <span className="material-symbols-outlined ml-2" style={{ fontSize: 36, fontVariationSettings: "'wght' 700" }}>
                                    {dirIcon}
                                </span>
                            </div>
                            <div className="mb-1">
                                <div className="text-xs uppercase tracking-widest mb-1" style={{ color: "#c6c6cd" }}>Target Price</div>
                                <div className="text-xl font-mono font-bold" style={{ color: "#dae2fd" }}>
                                    {fmtPrice(prediction.targetPrice)}
                                </div>
                            </div>
                        </div>

                        {/* Stats grid */}
                        <div className="grid grid-cols-2 gap-3 mb-6">
                            <div className="p-3 rounded-sm" style={{ background: "#131b2e" }}>
                                <div className="text-[10px] uppercase tracking-widest mb-1" style={{ color: "#909097" }}>Confidence</div>
                                <div className={`text-lg font-bold ${confClass}`}>{prediction.confidence}%</div>
                            </div>
                            <div className="p-3 rounded-sm" style={{ background: "#131b2e" }}>
                                <div className="text-[10px] uppercase tracking-widest mb-1" style={{ color: "#909097" }}>Model Agreement</div>
                                <div className="text-lg font-bold" style={{ color: "#adc6ff" }}>{prediction.modelAgreement}</div>
                            </div>
                            <div className="p-3 rounded-sm" style={{ background: "#131b2e" }}>
                                <div className="text-[10px] uppercase tracking-widest mb-1" style={{ color: "#909097" }}>Expected Range</div>
                                <div className="text-xs font-mono" style={{ color: "#dae2fd" }}>
                                    {fmtPrice(prediction.lowerBand)} – {fmtPrice(prediction.upperBand)}
                                </div>
                            </div>
                            <div className="p-3 rounded-sm" style={{ background: "#131b2e" }}>
                                <div className="text-[10px] uppercase tracking-widest mb-1" style={{ color: "#909097" }}>Change</div>
                                <div className="text-lg font-bold" style={{ color: dirColor }}>
                                    {prediction.pctChange >= 0 ? "+" : ""}{prediction.pctChange.toFixed(2)}%
                                </div>
                            </div>
                        </div>

                        {/* NL summary */}
                        <div
                            className="p-3 rounded-sm mb-4"
                            style={{ background: "rgba(78,222,163,0.03)", borderLeft: `2px solid ${dirColor}` }}
                        >
                            <p className="text-xs leading-relaxed italic" style={{ color: "#c6c6cd" }}>
                                &ldquo;{prediction.summary}&rdquo;
                            </p>
                        </div>

                        {/* Model breakdown toggle */}
                        <button
                            onClick={() => setExpanded(!expanded)}
                            className="w-full flex items-center justify-between py-2 text-xs font-bold uppercase tracking-widest transition-colors"
                            style={{ color: "#909097" }}
                        >
                            <span>Model Breakdown</span>
                            <span className="material-symbols-outlined" style={{ fontSize: 18, transform: expanded ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>
                                expand_more
                            </span>
                        </button>

                        {expanded && (
                            <div className="pt-3 space-y-3">
                                {prediction.models.map((m) => (
                                    <div key={m.name}>
                                        <div className="flex justify-between text-[10px] mb-1">
                                            <span className="font-mono" style={{ color: "#c6c6cd" }}>{m.name}</span>
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono" style={{ color: "#dae2fd" }}>{fmtPrice(m.prediction)}</span>
                                                <span style={{ color: m.direction === "UP" ? "#4edea3" : "#ffb4ab" }}>
                                                    {m.direction}
                                                </span>
                                                <span style={{ color: "#909097" }}>w={m.weight.toFixed(2)}</span>
                                            </div>
                                        </div>
                                        <div className="h-1 rounded-full overflow-hidden" style={{ background: "#2d3449" }}>
                                            <div
                                                className="h-full rounded-full"
                                                style={{
                                                    width: `${m.confidence}%`,
                                                    background: m.direction === "UP" ? "#4edea3" : "#ffb4ab",
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                ) : (
                    <div className="space-y-3">
                        <div className="skeleton h-12 w-full" />
                        <div className="skeleton h-6 w-3/4" />
                        <div className="skeleton h-6 w-1/2" />
                        <div className="skeleton h-20 w-full" />
                    </div>
                )}
            </div>
        </div>
    );
}
