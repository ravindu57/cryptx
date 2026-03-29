"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
    { href: "/dashboard",       icon: "grid_view",              label: "Dashboard" },
    { href: "/predictions",     icon: "psychology",             label: "Prediction Engine" },
    { href: "/portfolio",       icon: "account_balance_wallet", label: "Portfolio" },
    { href: "/alerts",          icon: "notifications_active",   label: "Alerts" },
    { href: "/onchain",         icon: "account_tree",           label: "On-Chain Metrics" },
    { href: "/backtesting",     icon: "analytics",              label: "Backtesting" },
];

const TIER_INFO = {
    label: "Institutional",
    tier: "Tier 3",
    color: "#f4c430",
    bg: "rgba(244, 196, 48, 0.1)",
    border: "rgba(244, 196, 48, 0.2)",
    icon: "workspace_premium",
};

export default function Sidebar() {
    const path = usePathname();

    return (
        <aside
            className="sidebar-glass fixed left-0 top-14 bottom-0 flex flex-col w-60 z-30"
            style={{ paddingTop: "10px" }}
        >
            {/* User tier panel */}
            <div
                className="mx-3 mb-3 p-3 rounded-xl"
                style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.06)",
                }}
            >
                <div className="flex items-center gap-3">
                    {/* Avatar */}
                    <div
                        className="h-9 w-9 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0"
                        style={{
                            background: "linear-gradient(135deg, rgba(244,196,48,0.2), rgba(244,196,48,0.08))",
                            border: "1px solid rgba(244,196,48,0.25)",
                            color: TIER_INFO.color,
                        }}
                    >
                        <span className="material-symbols-outlined" style={{ fontSize: 18, fontVariationSettings: "'FILL' 1, 'wght' 600" }}>
                            {TIER_INFO.icon}
                        </span>
                    </div>
                    <div className="min-w-0">
                        <div className="text-xs font-semibold truncate" style={{ color: "var(--text-primary)" }}>
                            {TIER_INFO.label}
                        </div>
                        <div className="text-[9px] font-bold uppercase tracking-widest mt-0.5" style={{ color: TIER_INFO.color }}>
                            {TIER_INFO.tier} Access
                        </div>
                    </div>
                    {/* Live indicator */}
                    <div className="ml-auto flex-shrink-0">
                        <span className="live-dot" />
                    </div>
                </div>
            </div>

            {/* Section label */}
            <div
                className="px-5 pb-1 text-[9px] font-bold uppercase tracking-widest"
                style={{ color: "var(--text-faint)" }}
            >
                Navigation
            </div>

            {/* Nav links */}
            <nav className="flex-1 py-1 overflow-y-auto no-scrollbar">
                {links.map((l) => {
                    const active = path === l.href || (l.href !== "/" && path.startsWith(l.href.split("?")[0]));
                    return (
                        <Link
                            key={l.label}
                            href={l.href}
                            className="sidebar-link"
                            style={{ color: active ? "#00e5a0" : "var(--text-secondary)" }}
                        >
                            {/* active left bar rendered by CSS */}
                            {active && (
                                <span
                                    className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full"
                                    style={{
                                        background: "var(--primary)",
                                        boxShadow: "0 0 10px var(--primary)",
                                        left: "-8px",
                                    }}
                                />
                            )}
                            <span
                                className="material-symbols-outlined"
                                style={{
                                    fontSize: 20,
                                    fontVariationSettings: active ? "'FILL' 1, 'wght' 500" : "'FILL' 0, 'wght' 400",
                                    color: active ? "#00e5a0" : "var(--text-muted)",
                                    transition: "all 0.2s",
                                }}
                            >
                                {l.icon}
                            </span>
                            <span className="flex-1 text-xs font-medium">{l.label}</span>
                            {active && (
                                <span
                                    className="w-1 h-1 rounded-full flex-shrink-0"
                                    style={{ background: "#00e5a0", boxShadow: "0 0 6px #00e5a0" }}
                                />
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Divider */}
            <div className="mx-3 divider my-2" />

            {/* System status */}
            <div
                className="mx-3 mb-3 p-3 rounded-xl"
                style={{
                    background: "rgba(0,229,160,0.04)",
                    border: "1px solid rgba(0,229,160,0.1)",
                }}
            >
                <div className="text-[9px] font-bold uppercase tracking-widest mb-2" style={{ color: "var(--text-muted)" }}>
                    System Status
                </div>
                {[
                    { label: "AI Nodes", status: "Nominal" },
                    { label: "Data Feeds", status: "Live" },
                    { label: "Latency", status: "12ms" },
                ].map((s) => (
                    <div key={s.label} className="flex justify-between items-center mb-1.5 last:mb-0">
                        <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>{s.label}</span>
                        <span className="text-[10px] font-bold" style={{ color: "#00e5a0" }}>{s.status}</span>
                    </div>
                ))}
            </div>

            {/* Upgrade CTA */}
            <div className="p-3 pb-4">
                <button
                    className="btn-primary w-full justify-center text-xs py-2.5"
                    style={{ borderRadius: "10px" }}
                >
                    <span className="material-symbols-outlined" style={{ fontSize: 15, fontVariationSettings: "'FILL' 1" }}>
                        bolt
                    </span>
                    Upgrade to Pro
                </button>
            </div>
        </aside>
    );
}
