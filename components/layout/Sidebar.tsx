"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
    { href: "/dashboard", icon: "dashboard", label: "Dashboard" },
    { href: "/predictions", icon: "psychology", label: "Prediction Engine" },
    { href: "/portfolio", icon: "account_balance_wallet", label: "Portfolio" },
    { href: "/alerts", icon: "notifications_active", label: "Alerts" },
    { href: "/onchain", icon: "account_tree", label: "On-Chain Metrics" },
    { href: "/backtesting", icon: "analytics", label: "Backtesting" },
];

export default function Sidebar() {
    const path = usePathname();

    return (
        <aside
            className="fixed left-0 top-24 bottom-0 flex flex-col w-64 z-30"
            style={{ background: "#0b1326", borderRight: "1px solid rgba(69,70,77,0.1)" }}
        >
            {/* User tier */}
            <div className="px-6 py-6" style={{ borderBottom: "1px solid rgba(69,70,77,0.1)" }}>
                <div className="flex items-center gap-3">
                    <div
                        className="h-10 w-10 rounded-sm flex items-center justify-center text-sm font-bold"
                        style={{ background: "#222a3d", color: "#4edea3" }}
                    >
                        I
                    </div>
                    <div>
                        <div className="text-sm font-bold" style={{ color: "#adc6ff" }}>Institutional</div>
                        <div className="text-[10px] uppercase tracking-tighter" style={{ color: "#909097" }}>
                            Tier 3 Access
                        </div>
                    </div>
                </div>
            </div>

            {/* Nav links */}
            <nav className="flex-1 py-4">
                {links.map((l) => {
                    const active = path === l.href || (l.href !== "/" && path.startsWith(l.href.split("?")[0]));
                    return (
                        <Link
                            key={l.label}
                            href={l.href}
                            className="flex items-center gap-3 px-6 py-3 transition-all text-sm font-medium"
                            style={{
                                color: active ? "#4edea3" : "#c6c6cd",
                                background: active ? "#131b2e" : "transparent",
                                borderRight: active ? "4px solid #4edea3" : "4px solid transparent",
                            }}
                        >
                            <span
                                className="material-symbols-outlined"
                                style={{ fontSize: 22, fontVariationSettings: active ? "'FILL' 1" : "'FILL' 0" }}
                            >
                                {l.icon}
                            </span>
                            {l.label}
                        </Link>
                    );
                })}
            </nav>

            {/* Upgrade CTA */}
            <div className="p-6">
                <button
                    className="w-full py-2 text-xs font-bold uppercase tracking-widest rounded-sm transition-all hover:brightness-110"
                    style={{ background: "#4edea3", color: "#003824" }}
                >
                    Upgrade to Pro
                </button>
            </div>
        </aside>
    );
}
