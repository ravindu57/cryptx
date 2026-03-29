"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import Ticker from "@/components/layout/Ticker";

interface AlertConfig {
    id: string; coin: string; type: string; threshold: string; direction: string; active: boolean;
}

const DEFAULT_ALERTS: AlertConfig[] = [
    { id: "1", coin: "BTC", type: "Price",           threshold: "70000", direction: "above", active: true  },
    { id: "2", coin: "ETH", type: "Confidence Drop", threshold: "50",    direction: "below", active: true  },
    { id: "3", coin: "SOL", type: "Direction Change", threshold: "",   direction: "DOWN",  active: false },
];

const NOTIFICATION_ICONS: Record<string, string> = {
    notifications_active: "#00e5a0",
    trending_up:          "#00e5a0",
    warning:              "#f4c430",
    trending_down:        "#ff7b7b",
};

const ALERT_TYPE_INFO = [
    { icon: "price_change",   color: "#00e5a0", label: "Price Threshold",      desc: "Triggers when asset crosses a target price level" },
    { icon: "psychology",     color: "#7c6bfe", label: "Prediction Direction",  desc: "Notifies on AI direction signal change (BULL/BEAR)" },
    { icon: "trending_down",  color: "#ff7b7b", label: "Confidence Drop",       desc: "Alerts when model confidence falls below threshold" },
    { icon: "mood",           color: "#f4c430", label: "Sentiment Shift",       desc: "Tracks social sentiment bull/bear transitions" },
];

export default function AlertsPage() {
    const [alerts, setAlerts] = useState<AlertConfig[]>(DEFAULT_ALERTS);
    const [showNew, setShowNew] = useState(false);
    const [newAlert, setNewAlert] = useState({ coin: "BTC", type: "Price", threshold: "", direction: "above" });
    const [notifications, setNotifications] = useState([
        { id: "n1", text: "BTC crossed $65,000 price threshold", time: "2m ago",  icon: "notifications_active" },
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
        <div style={{ background: "var(--surface-base)", minHeight: "100vh" }}>
            <Navbar />
            <Ticker />
            <Sidebar />

            <main style={{ marginLeft: 240, paddingTop: "90px", paddingBottom: 40 }}>
                <div className="px-8">

                    {/* Header */}
                    <motion.div
                        className="flex justify-between items-end mb-8"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <div
                                    className="w-8 h-8 rounded-xl flex items-center justify-center"
                                    style={{ background: "rgba(0,229,160,0.1)", border: "1px solid rgba(0,229,160,0.2)" }}
                                >
                                    <span
                                        className="material-symbols-outlined"
                                        style={{ fontSize: 18, color: "#00e5a0", fontVariationSettings: "'FILL' 1" }}
                                    >
                                        notifications_active
                                    </span>
                                </div>
                                <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
                                    Automated Alerts
                                </h1>
                            </div>
                            <p className="text-xs" style={{ color: "var(--text-muted)", paddingLeft: "44px" }}>
                                Configure price thresholds, prediction shifts, and confidence drop alerts
                            </p>
                        </div>

                        {/* Stats */}
                        <div className="flex gap-3">
                            {[
                                { val: alerts.filter((a) => a.active).length, label: "Active",  color: "#00e5a0", bg: "rgba(0,229,160,0.06)", border: "rgba(0,229,160,0.15)" },
                                { val: alerts.filter((a) => !a.active).length, label: "Paused", color: "var(--text-muted)", bg: "rgba(255,255,255,0.03)", border: "rgba(255,255,255,0.07)" },
                                { val: notifications.length, label: "Unread",  color: "#f4c430", bg: "rgba(244,196,48,0.06)", border: "rgba(244,196,48,0.15)" },
                            ].map((s) => (
                                <div
                                    key={s.label}
                                    className="px-4 py-2.5 rounded-xl text-center"
                                    style={{ background: s.bg, border: `1px solid ${s.border}`, minWidth: 70 }}
                                >
                                    <div className="text-xl font-bold font-mono" style={{ color: s.color }}>{s.val}</div>
                                    <div className="text-[9px] uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>{s.label}</div>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    <div className="grid grid-cols-12 gap-6">

                        {/* ---- LEFT: Alert Config ---- */}
                        <div className="col-span-12 lg:col-span-7 space-y-4">

                            {/* New alert form toggle */}
                            <AnimatePresence>
                                {showNew && (
                                    <motion.div
                                        className="glass-card rounded-2xl p-5 overflow-hidden"
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: "auto" }}
                                        exit={{ opacity: 0, height: 0 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        {/* gradient top line */}
                                        <div
                                            className="absolute top-0 left-0 right-0 h-[2px]"
                                            style={{ background: "linear-gradient(90deg, #00e5a0, #7c6bfe, transparent)" }}
                                        />
                                        <div className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "#00e5a0" }}>
                                            New Alert Configuration
                                        </div>
                                        <div className="grid grid-cols-2 gap-3 mb-4">
                                            {[
                                                { label: "Coin", type: "text", val: newAlert.coin, key: "coin", ph: "e.g. BTC" },
                                                { label: "Type", type: "select", val: newAlert.type, key: "type", opts: ["Price", "Confidence Drop", "Direction Change", "Sentiment Shift"] },
                                                { label: "Threshold", type: "text", val: newAlert.threshold, key: "threshold", ph: "e.g. 70000" },
                                                { label: "Direction", type: "select", val: newAlert.direction, key: "direction", opts: ["above", "below", "UP", "DOWN"] },
                                            ].map((f) => (
                                                <div key={f.key}>
                                                    <div className="text-[9px] uppercase tracking-widest mb-1.5 font-bold" style={{ color: "var(--text-muted)" }}>
                                                        {f.label}
                                                    </div>
                                                    {f.type === "select" ? (
                                                        <select
                                                            value={f.val}
                                                            onChange={(e) => setNewAlert((p) => ({ ...p, [f.key]: e.target.value }))}
                                                            className="input-glass w-full"
                                                            style={{ appearance: "none" }}
                                                        >
                                                            {(f as any).opts.map((o: string) => <option key={o}>{o}</option>)}
                                                        </select>
                                                    ) : (
                                                        <input
                                                            placeholder={(f as any).ph}
                                                            value={f.val}
                                                            onChange={(e) => setNewAlert((p) => ({ ...p, [f.key]: e.target.value }))}
                                                            className="input-glass w-full"
                                                        />
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                        <div className="flex gap-2">
                                            <button onClick={addAlert} className="btn-primary text-xs py-2 px-5">
                                                <span className="material-symbols-outlined" style={{ fontSize: 14 }}>add_circle</span>
                                                Create Alert
                                            </button>
                                            <button
                                                onClick={() => setShowNew(false)}
                                                className="btn-ghost text-xs py-2 px-4"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Alerts list / header */}
                            <div className="glass-card rounded-2xl overflow-hidden">
                                {/* Card header */}
                                <div
                                    className="px-5 py-4 flex justify-between items-center"
                                    style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
                                >
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
                                            Active Alerts
                                        </span>
                                        <div className="badge badge-green">{alerts.filter((a) => a.active).length}</div>
                                    </div>
                                    <button
                                        onClick={() => setShowNew(!showNew)}
                                        className="btn-primary text-xs py-1.5 px-4"
                                    >
                                        <span className="material-symbols-outlined" style={{ fontSize: 14 }}>add</span>
                                        New Alert
                                    </button>
                                </div>

                                {/* Alert rows */}
                                <div>
                                    <AnimatePresence>
                                        {alerts.map((a, i) => {
                                            const isActive = a.active;
                                            return (
                                                <motion.div
                                                    key={a.id}
                                                    layout
                                                    initial={{ opacity: 0, x: -12 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    exit={{ opacity: 0, x: 12, height: 0, padding: 0 }}
                                                    transition={{ delay: i * 0.05 }}
                                                    className="flex items-center justify-between px-5 py-4"
                                                    style={{
                                                        borderBottom: i < alerts.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none",
                                                    }}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        {/* Coin avatar */}
                                                        <div
                                                            className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0"
                                                            style={{
                                                                background: isActive ? "rgba(0,229,160,0.08)" : "rgba(255,255,255,0.04)",
                                                                border: isActive ? "1px solid rgba(0,229,160,0.2)" : "1px solid rgba(255,255,255,0.07)",
                                                                color: isActive ? "#00e5a0" : "var(--text-muted)",
                                                            }}
                                                        >
                                                            {a.coin}
                                                        </div>
                                                        <div>
                                                            <div className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                                                                <span style={{ color: isActive ? "#00e5a0" : "var(--text-muted)" }}>{a.coin}</span>{" "}
                                                                {a.type} {a.threshold ? `${a.direction} $${a.threshold}` : `→ ${a.direction}`}
                                                            </div>
                                                            <div className="text-[9px] uppercase tracking-widest mt-0.5" style={{ color: "var(--text-muted)" }}>
                                                                {a.type} Alert
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-2">
                                                        <div
                                                            className="text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full"
                                                            style={{
                                                                background: isActive ? "rgba(0,229,160,0.08)" : "rgba(255,255,255,0.04)",
                                                                color: isActive ? "#00e5a0" : "var(--text-muted)",
                                                                border: isActive ? "1px solid rgba(0,229,160,0.15)" : "1px solid rgba(255,255,255,0.07)",
                                                            }}
                                                        >
                                                            {isActive ? "● Active" : "○ Paused"}
                                                        </div>
                                                        <button
                                                            onClick={() => toggleAlert(a.id)}
                                                            className="text-[10px] font-bold px-2.5 py-1 rounded-lg transition-all"
                                                            style={{
                                                                background: "rgba(255,255,255,0.04)",
                                                                border: "1px solid rgba(255,255,255,0.07)",
                                                                color: isActive ? "#f4c430" : "#00e5a0",
                                                            }}
                                                            onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.07)")}
                                                            onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)")}
                                                        >
                                                            {isActive ? "Pause" : "Resume"}
                                                        </button>
                                                        <button
                                                            onClick={() => setAlerts((p) => p.filter((x) => x.id !== a.id))}
                                                            className="w-7 h-7 rounded-lg flex items-center justify-center transition-all"
                                                            style={{
                                                                background: "rgba(255,123,123,0.06)",
                                                                border: "1px solid rgba(255,123,123,0.15)",
                                                            }}
                                                            onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(255,123,123,0.12)")}
                                                            onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(255,123,123,0.06)")}
                                                        >
                                                            <span className="material-symbols-outlined" style={{ fontSize: 14, color: "#ff7b7b" }}>
                                                                delete
                                                            </span>
                                                        </button>
                                                    </div>
                                                </motion.div>
                                            );
                                        })}
                                    </AnimatePresence>

                                    {alerts.length === 0 && (
                                        <div className="py-12 text-center">
                                            <span className="material-symbols-outlined" style={{ fontSize: 40, color: "var(--text-faint)" }}>
                                                notifications_off
                                            </span>
                                            <div className="text-sm mt-3" style={{ color: "var(--text-muted)" }}>No alerts configured</div>
                                            <button onClick={() => setShowNew(true)} className="btn-primary text-xs py-2 px-4 mt-4">
                                                Create First Alert
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Alert type info cards */}
                            <div className="glass-card rounded-2xl p-5">
                                <div className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "var(--text-muted)" }}>
                                    Available Alert Types
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    {ALERT_TYPE_INFO.map((t, i) => (
                                        <motion.div
                                            key={t.label}
                                            className="flex items-start gap-3 p-3 rounded-xl"
                                            style={{
                                                background: "rgba(255,255,255,0.02)",
                                                border: "1px solid rgba(255,255,255,0.05)",
                                            }}
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.3 + i * 0.07 }}
                                        >
                                            <div
                                                className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                                                style={{ background: `${t.color}12`, border: `1px solid ${t.color}25` }}
                                            >
                                                <span className="material-symbols-outlined" style={{ fontSize: 16, color: t.color, fontVariationSettings: "'FILL' 1" }}>
                                                    {t.icon}
                                                </span>
                                            </div>
                                            <div>
                                                <div className="text-xs font-bold mb-0.5" style={{ color: "var(--text-primary)" }}>{t.label}</div>
                                                <div className="text-[10px] leading-relaxed" style={{ color: "var(--text-muted)" }}>{t.desc}</div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* ---- RIGHT: Notification Feed ---- */}
                        <div className="col-span-12 lg:col-span-5 space-y-4">

                            {/* Feed */}
                            <div className="glass-card rounded-2xl overflow-hidden">
                                <div
                                    className="px-5 py-4 flex justify-between items-center"
                                    style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
                                >
                                    <div className="flex items-center gap-2">
                                        <span className="material-symbols-outlined" style={{ fontSize: 16, color: "#f4c430", fontVariationSettings: "'FILL' 1" }}>
                                            inbox
                                        </span>
                                        <span className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
                                            Recent Notifications
                                        </span>
                                        {notifications.length > 0 && (
                                            <div className="badge badge-gold">{notifications.length}</div>
                                        )}
                                    </div>
                                    {notifications.length > 0 && (
                                        <button
                                            onClick={() => setNotifications([])}
                                            className="text-[9px] font-bold uppercase tracking-widest transition-colors"
                                            style={{ color: "var(--text-muted)" }}
                                            onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "var(--text-primary)")}
                                            onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "var(--text-muted)")}
                                        >
                                            Clear All
                                        </button>
                                    )}
                                </div>

                                <div>
                                    <AnimatePresence>
                                        {notifications.map((n, i) => (
                                            <motion.div
                                                key={n.id}
                                                layout
                                                initial={{ opacity: 0, y: -8 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, height: 0 }}
                                                transition={{ delay: i * 0.05 }}
                                                className="flex items-start gap-3 px-5 py-4"
                                                style={{ borderBottom: i < notifications.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}
                                            >
                                                <div
                                                    className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                                                    style={{
                                                        background: `${NOTIFICATION_ICONS[n.icon]}12`,
                                                        border: `1px solid ${NOTIFICATION_ICONS[n.icon]}25`,
                                                    }}
                                                >
                                                    <span
                                                        className="material-symbols-outlined"
                                                        style={{ fontSize: 16, color: NOTIFICATION_ICONS[n.icon], fontVariationSettings: "'FILL' 1" }}
                                                    >
                                                        {n.icon}
                                                    </span>
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="text-xs leading-relaxed" style={{ color: "var(--text-primary)" }}>{n.text}</div>
                                                    <div className="text-[9px] mt-1" style={{ color: "var(--text-muted)" }}>{n.time}</div>
                                                </div>
                                                <button
                                                    onClick={() => setNotifications((p) => p.filter((x) => x.id !== n.id))}
                                                    className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 transition-all"
                                                    style={{ background: "rgba(255,255,255,0.04)" }}
                                                    onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.08)")}
                                                    onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)")}
                                                >
                                                    <span className="material-symbols-outlined" style={{ fontSize: 13, color: "var(--text-faint)" }}>
                                                        close
                                                    </span>
                                                </button>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>

                                    {notifications.length === 0 && (
                                        <div className="py-12 text-center">
                                            <span className="material-symbols-outlined" style={{ fontSize: 36, color: "var(--text-faint)" }}>
                                                done_all
                                            </span>
                                            <div className="text-sm mt-3" style={{ color: "var(--text-muted)" }}>All caught up!</div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Channel preferences */}
                            <div className="glass-card rounded-2xl p-5">
                                <div className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "var(--text-muted)" }}>
                                    Delivery Channels
                                </div>
                                {[
                                    { icon: "email",            label: "Email Alerts",       active: true,  color: "#4db8ff" },
                                    { icon: "phone_android",    label: "Push Notifications", active: true,  color: "#00e5a0" },
                                    { icon: "webhook",          label: "Webhook / API",      active: false, color: "#7c6bfe" },
                                    { icon: "dataset_linked",   label: "Discord Bot",        active: false, color: "#f4c430" },
                                ].map((ch, i) => (
                                    <div key={ch.label}
                                        className="flex items-center justify-between py-2.5"
                                        style={{ borderBottom: i < 3 ? "1px solid rgba(255,255,255,0.04)" : "none" }}
                                    >
                                        <div className="flex items-center gap-3">
                                            <span
                                                className="material-symbols-outlined"
                                                style={{ fontSize: 18, color: ch.active ? ch.color : "var(--text-muted)", fontVariationSettings: "'FILL' 1" }}
                                            >
                                                {ch.icon}
                                            </span>
                                            <span className="text-xs font-medium" style={{ color: ch.active ? "var(--text-primary)" : "var(--text-muted)" }}>
                                                {ch.label}
                                            </span>
                                        </div>
                                        <div
                                            className="w-9 h-5 rounded-full relative cursor-pointer transition-all"
                                            style={{
                                                background: ch.active ? "rgba(0,229,160,0.3)" : "rgba(255,255,255,0.08)",
                                                border: ch.active ? "1px solid rgba(0,229,160,0.4)" : "1px solid rgba(255,255,255,0.1)",
                                            }}
                                        >
                                            <span
                                                className="absolute top-0.5 w-4 h-4 rounded-full transition-all"
                                                style={{
                                                    background: ch.active ? "#00e5a0" : "rgba(255,255,255,0.3)",
                                                    left: ch.active ? "18px" : "2px",
                                                    boxShadow: ch.active ? "0 0 8px rgba(0,229,160,0.5)" : "none",
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <footer
                    className="mx-8 mt-8 py-4 px-6 rounded-xl flex justify-between items-center"
                    style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}
                >
                    <span className="text-[10px]" style={{ color: "var(--text-faint)" }}>© 2026 CryptoVision AI</span>
                    <span className="text-[10px]" style={{ color: "var(--text-faint)" }}>⚠ Not financial advice</span>
                </footer>
            </main>
        </div>
    );
}
