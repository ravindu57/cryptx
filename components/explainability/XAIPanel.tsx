"use client";
import type { PredictionResult } from "@/lib/prediction/engine";
import { fmtPrice } from "@/lib/api/coingecko";

interface Props {
    prediction: PredictionResult | null;
    coinName: string;
}

export default function XAIPanel({ prediction, coinName }: Props) {
    if (!prediction) {
        return (
            <div className="p-6 rounded-lg" style={{ background: "#131b2e" }}>
                <div className="skeleton h-4 w-48 mb-4" />
                {Array(6).fill(0).map((_, i) => (
                    <div key={i} className="skeleton h-3 w-full mb-3" />
                ))}
            </div>
        );
    }

    const maxAbs = Math.max(...prediction.features.map((f) => Math.abs(f.contribution)));

    return (
        <div className="p-6 rounded-lg" style={{ background: "#131b2e" }}>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <span className="material-symbols-outlined" style={{ color: "#e9c349", fontSize: 16 }}>psychology</span>
                        <span className="text-xs font-bold uppercase tracking-widest" style={{ color: "#909097" }}>
                            Feature Importance (SHAP)
                        </span>
                    </div>
                    <h3 className="text-sm font-bold" style={{ color: "#dae2fd" }}>
                        Why this prediction for {coinName}?
                    </h3>
                </div>
                <span className="material-symbols-outlined" style={{ color: "#909097", fontSize: 18 }}>info</span>
            </div>

            <div className="space-y-4">
                {prediction.features.map((f) => {
                    const isPos = f.contribution >= 0;
                    const barPct = (Math.abs(f.contribution) / maxAbs) * 100;
                    const color = isPos ? "#4edea3" : "#ffb4ab";

                    return (
                        <div key={f.name}>
                            <div className="flex justify-between text-[10px] mb-1">
                                <span style={{ color: "#c6c6cd" }}>{f.name}</span>
                                <span style={{ color }}>
                                    {isPos ? "+" : ""}{f.contribution}%
                                </span>
                            </div>
                            <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "#2d3449" }}>
                                {isPos ? (
                                    <div className="h-full rounded-full" style={{ width: `${barPct}%`, background: color }} />
                                ) : (
                                    <div className="h-full rounded-full ml-auto" style={{ width: `${barPct}%`, background: color }} />
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Natural language summary */}
            <div
                className="mt-6 p-4 rounded-sm"
                style={{
                    background: "rgba(78,222,163,0.03)",
                    borderLeft: "2px solid #e9c349",
                }}
            >
                <div className="text-[10px] uppercase tracking-widest mb-2 font-bold" style={{ color: "#e9c349" }}>
                    AI Analyst Insight
                </div>
                <p className="text-xs leading-relaxed" style={{ color: "#c6c6cd" }}>
                    {prediction.summary}
                </p>
            </div>

            {/* Model weights */}
            <div className="mt-4">
                <div className="text-[10px] uppercase tracking-widest mb-3" style={{ color: "#909097" }}>Ensemble Model Weights</div>
                <div className="flex gap-2 flex-wrap">
                    {prediction.models.map((m) => (
                        <div key={m.name} className="flex items-center gap-1">
                            <span className="text-[9px] font-mono" style={{ color: "#909097" }}>{m.name}</span>
                            <span
                                className="text-[9px] font-bold px-1.5 py-0.5 rounded-sm"
                                style={{
                                    background: m.direction === "UP" ? "rgba(78,222,163,0.1)" : "rgba(255,180,171,0.1)",
                                    color: m.direction === "UP" ? "#4edea3" : "#ffb4ab",
                                }}
                            >
                                {(m.weight * 100).toFixed(0)}%
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
