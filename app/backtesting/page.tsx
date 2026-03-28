"use client";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import Ticker from "@/components/layout/Ticker";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from "recharts";

const MODELS = ["LSTM", "ARIMA", "XGBoost", "Prophet", "TFT", "Ensemble"];
const COINS = ["BTC", "ETH", "SOL", "ADA", "DOT"];

const mockAccuracy = COINS.map((coin) => ({
    coin,
    ...Object.fromEntries(MODELS.map((m) => [m, Math.round(55 + Math.random() * 20)])),
}));

const rollingDA = Array.from({ length: 12 }, (_, i) => ({
    month: `${i + 1}/25`,
    LSTM: 58 + Math.random() * 15,
    Ensemble: 62 + Math.random() * 12,
    XGBoost: 56 + Math.random() * 14,
}));

const tooltip = {
    contentStyle: { background: "#131b2e", border: "1px solid #2d3449", borderRadius: 4, fontSize: 11 },
    labelStyle: { color: "#c6c6cd" },
};

export default function BacktestingPage() {
    return (
        <div style={{ background: "#0b1326", minHeight: "100vh" }}>
            <Navbar />
            <Ticker />
            <Sidebar />
            <main className="ml-64 pt-24 p-10">
                <div className="mb-10">
                    <h1 className="text-3xl font-extrabold tracking-tight mb-2" style={{ color: "#dae2fd" }}>Backtesting Reports</h1>
                    <p className="text-sm" style={{ color: "#c6c6cd" }}>Walk-Forward Validation results — models trained only on past data, tested on unseen future candles.</p>
                </div>

                {/* Summary table */}
                <div className="rounded-lg overflow-hidden mb-10" style={{ background: "#131b2e" }}>
                    <div className="px-6 py-4" style={{ borderBottom: "1px solid rgba(69,70,77,0.1)" }}>
                        <h2 className="text-sm font-bold uppercase tracking-widest" style={{ color: "#dae2fd" }}>Model Performance by Asset (Directional Accuracy %)</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead style={{ background: "#2d3449" }}>
                                <tr>
                                    <th className="px-6 py-3 text-[10px] font-mono uppercase tracking-widest" style={{ color: "#909097" }}>Asset</th>
                                    {MODELS.map((m) => (
                                        <th key={m} className="px-6 py-3 text-[10px] font-mono uppercase tracking-widest" style={{ color: "#909097" }}>{m}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {mockAccuracy.map((row) => (
                                    <tr key={row.coin} style={{ borderBottom: "1px solid rgba(69,70,77,0.1)" }}
                                        onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "#222a3d")}
                                        onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "transparent")}
                                    >
                                        <td className="px-6 py-4 font-bold" style={{ color: "#dae2fd" }}>{row.coin}</td>
                                        {MODELS.map((m) => {
                                            const val = (row[m as keyof typeof row] as unknown) as number;
                                            const color = val >= 65 ? "#4edea3" : val >= 58 ? "#e9c349" : "#ffb4ab";
                                            return (
                                                <td key={m} className="px-6 py-4 font-mono text-sm" style={{ color }}>
                                                    {val}%
                                                    {m === "Ensemble" && <span className="ml-1 text-[10px]" style={{ color: "#4edea3" }}>★</span>}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Charts */}
                <div className="grid grid-cols-12 gap-8">
                    {/* Bar chart: accuracy by model for BTC */}
                    <div className="col-span-12 lg:col-span-6 p-6 rounded-lg" style={{ background: "#131b2e" }}>
                        <h3 className="text-sm font-bold uppercase tracking-widest mb-6" style={{ color: "#dae2fd" }}>
                            Model Accuracy — BTC (24h Horizon)
                        </h3>
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={MODELS.map((m) => ({ model: m, accuracy: (mockAccuracy[0][m as keyof typeof mockAccuracy[0]] as unknown) as number }))}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(69,70,77,0.2)" />
                                <XAxis dataKey="model" tick={{ fill: "#909097", fontSize: 10 }} axisLine={false} />
                                <YAxis domain={[50, 85]} tick={{ fill: "#909097", fontSize: 10 }} axisLine={false} tickLine={false} />
                                <Tooltip {...tooltip} formatter={(v: number) => `${v.toFixed(1)}%`} />
                                <Bar dataKey="accuracy" fill="#4edea3" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Rolling DA */}
                    <div className="col-span-12 lg:col-span-6 p-6 rounded-lg" style={{ background: "#131b2e" }}>
                        <h3 className="text-sm font-bold uppercase tracking-widest mb-6" style={{ color: "#dae2fd" }}>
                            Rolling Directional Accuracy — 12 Month
                        </h3>
                        <ResponsiveContainer width="100%" height={280}>
                            <LineChart data={rollingDA}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(69,70,77,0.2)" />
                                <XAxis dataKey="month" tick={{ fill: "#909097", fontSize: 9 }} axisLine={false} />
                                <YAxis domain={[50, 82]} tick={{ fill: "#909097", fontSize: 10 }} axisLine={false} tickLine={false} />
                                <Tooltip {...tooltip} formatter={(v: number) => `${v.toFixed(1)}%`} />
                                <Legend wrapperStyle={{ fontSize: 10, color: "#909097" }} />
                                <Line type="monotone" dataKey="Ensemble" stroke="#4edea3" strokeWidth={2.5} dot={false} />
                                <Line type="monotone" dataKey="LSTM" stroke="#adc6ff" strokeWidth={1.5} dot={false} strokeDasharray="5 5" />
                                <Line type="monotone" dataKey="XGBoost" stroke="#e9c349" strokeWidth={1.5} dot={false} strokeDasharray="3 3" />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    {/* MAPE table */}
                    <div className="col-span-12 p-6 rounded-lg" style={{ background: "#131b2e" }}>
                        <h3 className="text-sm font-bold uppercase tracking-widest mb-6" style={{ color: "#dae2fd" }}>
                            Mean Absolute Percentage Error (MAPE) — All Models
                        </h3>
                        <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                            {MODELS.map((m, i) => {
                                const mape = (2.1 + i * 0.4).toFixed(2);
                                const sharpe = (1.8 - i * 0.1).toFixed(2);
                                const mdd = (12 + i * 3).toFixed(1);
                                return (
                                    <div key={m} className="p-4 rounded-lg text-center" style={{ background: "#222a3d" }}>
                                        <div className="text-xs font-bold mb-3" style={{ color: m === "Ensemble" ? "#4edea3" : "#adc6ff" }}>{m}</div>
                                        <div className="text-lg font-mono font-bold mb-1" style={{ color: "#dae2fd" }}>{mape}%</div>
                                        <div className="text-[10px] uppercase tracking-widest" style={{ color: "#909097" }}>MAPE</div>
                                        <div className="mt-2 text-xs font-mono" style={{ color: "#e9c349" }}>SR: {sharpe}</div>
                                        <div className="text-[10px]" style={{ color: "#ffb4ab" }}>MDD: {mdd}%</div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </main>
            <footer className="ml-64 py-8 px-10 mt-10" style={{ background: "#0b1326", borderTop: "1px solid rgba(69,70,77,0.15)" }}>
                <span className="text-xs" style={{ color: "#c6c6cd" }}>© 2026 CryptoVision AI. Walk-Forward Validation methodology applied. Past performance is not indicative of future results.</span>
            </footer>
        </div>
    );
}
