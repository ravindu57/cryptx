"use client";
import { useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import Ticker from "@/components/layout/Ticker";

interface AlertConfig {
    id: string; coin: string; type: string; threshold: string; direction: string; active: boolean;
}

const DEFAULT_ALERTS: AlertConfig[] = [
    { id: "1", coin: "BTC", type: "Price", threshold: "70000", direction: "above", active: true },
    { id: "2", coin: "ETH", type: "Confidence Drop", threshold: "50", direction: "below", active: true },
    { id: "3", coin: "SOL", type: "Direction Change", threshold: "", direction: "DOWN", active: false },
];

export default function AlertsPage() {
    const [alerts, setAlerts] = useState<AlertConfig[]>(DEFAULT_ALERTS);
    const [showNew, setShowNew] = useState(false);
    const [newAlert, setNewAlert] = useState({ coin: "BTC", type: "Price", threshold: "", direction: "above" });
    const [notifications, setNotifications] = useState([
        { id: "n1", text: "BTC crossed $65,000 price threshold", time: "2m ago", icon: "notifications_active" },
        { id: "n2", text: "ETH prediction direction changed to BULLISH (72% confidence)", time: "14m ago", icon: "trending_up" },
        { id: "n3", text: "SOL confidence dropped below 50% — consider reviewing", time: "1h ago", icon: "warning" },
    ]);

    const toggleAlert = (id: string) =>
        setAlerts((prev) => prev.map((a) => a.id === id ? { ...a, active: !a.active } : a));

    const addAlert = () => {
        if (newAlert.coin && newAlert.type) {
            setAlerts((prev) => [...prev, { ...newAlert, id: Date.now().toString(), active: true }]);
            setNewAlert({ coin: "BTC", type: "Price", threshold: "", direction: "above" });
            setShowNew(false);
        }
    };

    return (
        <div style={{ background: "#0b1326", minHeight: "100vh" }}>
            <Navbar />
            <Ticker />
            <Sidebar />
            <main className="ml-64 pt-24 p-10">
                <div className="mb-10">
                    <h1 className="text-3xl font-extrabold tracking-tight mb-2" style={{ color: "#dae2fd" }}>Automated Alerts</h1>
                    <p className="text-sm" style={{ color: "#c6c6cd" }}>Configure price thresholds, prediction shifts, and confidence drop alerts.</p>
                </div>

                <div className="grid grid-cols-12 gap-8">
                    {/* Alert Config */}
                    <div className="col-span-12 lg:col-span-7">
                        <div className="rounded-lg overflow-hidden" style={{ background: "#131b2e" }}>
                            <div className="px-6 py-4 flex justify-between items-center" style={{ borderBottom: "1px solid rgba(69,70,77,0.1)" }}>
                                <h2 className="text-sm font-bold uppercase tracking-widest" style={{ color: "#dae2fd" }}>Active Alerts ({alerts.filter(a => a.active).length})</h2>
                                <button
                                    onClick={() => setShowNew(!showNew)}
                                    className="flex items-center gap-2 px-3 py-1.5 rounded-sm text-xs font-bold transition-all hover:brightness-110"
                                    style={{ background: "#4edea3", color: "#003824" }}
                                >
                                    <span className="material-symbols-outlined" style={{ fontSize: 14 }}>add</span>
                                    New Alert
                                </button>
                            </div>

                            {showNew && (
                                <div className="px-6 py-4 gap-3 flex flex-wrap items-end" style={{ background: "#060e20", borderBottom: "1px solid rgba(69,70,77,0.1)" }}>
                                    {[
                                        { label: "Coin", type: "text", val: newAlert.coin, key: "coin", ph: "e.g. BTC" },
                                        { label: "Type", type: "select", val: newAlert.type, key: "type", opts: ["Price", "Confidence Drop", "Direction Change", "Sentiment Shift"] },
                                        { label: "Threshold", type: "text", val: newAlert.threshold, key: "threshold", ph: "e.g. 70000" },
                                        { label: "Direction", type: "select", val: newAlert.direction, key: "direction", opts: ["above", "below", "UP", "DOWN"] },
                                    ].map((f) => (
                                        <div key={f.key}>
                                            <div className="text-[10px] uppercase tracking-widest mb-1" style={{ color: "#909097" }}>{f.label}</div>
                                            {f.type === "select" ? (
                                                <select
                                                    value={f.val}
                                                    onChange={(e) => setNewAlert((p) => ({ ...p, [f.key]: e.target.value }))}
                                                    className="px-2 py-1.5 text-xs rounded-sm outline-none"
                                                    style={{ background: "#222a3d", color: "#dae2fd", border: "1px solid rgba(69,70,77,0.3)", minWidth: 130 }}
                                                >
                                                    {(f as any).opts.map((o: string) => <option key={o}>{o}</option>)}
                                                </select>
                                            ) : (
                                                <input
                                                    placeholder={(f as any).ph}
                                                    value={f.val}
                                                    onChange={(e) => setNewAlert((p) => ({ ...p, [f.key]: e.target.value }))}
                                                    className="px-2 py-1.5 text-xs rounded-sm outline-none"
                                                    style={{ background: "#222a3d", color: "#dae2fd", border: "1px solid rgba(69,70,77,0.3)", width: 100 }}
                                                />
                                            )}
                                        </div>
                                    ))}
                                    <button onClick={addAlert} className="px-4 py-1.5 rounded-sm text-xs font-bold" style={{ background: "#4edea3", color: "#003824" }}>Create</button>
                                </div>
                            )}

                            <div className="divide-y" style={{ borderColor: "rgba(69,70,77,0.1)" }}>
                                {alerts.map((a) => (
                                    <div key={a.id} className="px-6 py-4 flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div
                                                className="w-8 h-8 rounded-sm flex items-center justify-center text-xs font-bold"
                                                style={{ background: a.active ? "rgba(78,222,163,0.1)" : "rgba(144,144,151,0.1)", color: a.active ? "#4edea3" : "#909097" }}
                                            >
                                                {a.coin}
                                            </div>
                                            <div>
                                                <div className="text-sm font-medium" style={{ color: "#dae2fd" }}>
                                                    {a.type} {a.threshold ? `${a.direction} $${a.threshold}` : `→ ${a.direction}`}
                                                </div>
                                                <div className="text-[10px] uppercase tracking-widest" style={{ color: "#909097" }}>
                                                    {a.coin} • {a.type}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span
                                                className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase"
                                                style={{
                                                    background: a.active ? "rgba(78,222,163,0.1)" : "rgba(144,144,151,0.1)",
                                                    color: a.active ? "#4edea3" : "#909097",
                                                }}
                                            >
                                                {a.active ? "Active" : "Paused"}
                                            </span>
                                            <button
                                                onClick={() => toggleAlert(a.id)}
                                                className="text-[10px] font-bold uppercase transition-colors"
                                                style={{ color: "#adc6ff" }}
                                            >
                                                {a.active ? "Pause" : "Resume"}
                                            </button>
                                            <button
                                                onClick={() => setAlerts((p) => p.filter((x) => x.id !== a.id))}
                                                className="material-symbols-outlined transition-colors hover:text-white"
                                                style={{ color: "#ffb4ab", fontSize: 18 }}
                                            >
                                                delete
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Notification Feed */}
                    <div className="col-span-12 lg:col-span-5">
                        <div className="rounded-lg overflow-hidden" style={{ background: "#131b2e" }}>
                            <div className="px-6 py-4" style={{ borderBottom: "1px solid rgba(69,70,77,0.1)" }}>
                                <h2 className="text-sm font-bold uppercase tracking-widest" style={{ color: "#dae2fd" }}>Recent Notifications</h2>
                            </div>
                            <div className="divide-y" style={{ borderColor: "rgba(69,70,77,0.1)" }}>
                                {notifications.map((n) => (
                                    <div key={n.id} className="px-6 py-4 flex items-start gap-4">
                                        <span className="material-symbols-outlined mt-0.5" style={{ color: "#4edea3", fontSize: 20 }}>{n.icon}</span>
                                        <div className="flex-1">
                                            <div className="text-sm" style={{ color: "#dae2fd" }}>{n.text}</div>
                                            <div className="text-[10px] mt-1" style={{ color: "#909097" }}>{n.time}</div>
                                        </div>
                                        <button
                                            onClick={() => setNotifications((p) => p.filter((x) => x.id !== n.id))}
                                            className="material-symbols-outlined transition-colors hover:text-white flex-shrink-0"
                                            style={{ color: "#45464d", fontSize: 16, cursor: "pointer" }}
                                        >
                                            close
                                        </button>
                                    </div>
                                ))}
                                {notifications.length === 0 && (
                                    <div className="px-6 py-10 text-center text-sm" style={{ color: "#909097" }}>No new notifications</div>
                                )}
                            </div>
                        </div>

                        {/* Alert types info */}
                        <div className="mt-6 p-6 rounded-lg" style={{ background: "#131b2e" }}>
                            <h3 className="text-sm font-bold uppercase tracking-widest mb-4" style={{ color: "#dae2fd" }}>Alert Types Available</h3>
                            {[
                                { icon: "price_change", label: "Price Threshold", desc: "Triggers when asset crosses a target price" },
                                { icon: "psychology", label: "Prediction Direction", desc: "Notifies on AI direction signal change" },
                                { icon: "trending_down", label: "Confidence Drop", desc: "Alerts when model confidence falls below threshold" },
                                { icon: "mood", label: "Sentiment Shift", desc: "Tracks social sentiment bull/bear transitions" },
                            ].map((t) => (
                                <div key={t.label} className="flex items-start gap-3 mb-4">
                                    <span className="material-symbols-outlined" style={{ color: "#4edea3", fontSize: 20, flexShrink: 0 }}>{t.icon}</span>
                                    <div>
                                        <div className="text-xs font-bold" style={{ color: "#dae2fd" }}>{t.label}</div>
                                        <div className="text-[10px]" style={{ color: "#909097" }}>{t.desc}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
            <footer className="ml-64 py-8 px-10" style={{ background: "#0b1326", borderTop: "1px solid rgba(69,70,77,0.15)", marginTop: 40 }}>
                <span className="text-xs" style={{ color: "#c6c6cd" }}>© 2026 CryptoVision AI.</span>
            </footer>
        </div>
    );
}
