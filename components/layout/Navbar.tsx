"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const navLinks = [
    { href: "/dashboard", label: "Market" },
    { href: "/predictions", label: "Prediction Engine" },
    { href: "/prediction-chart", label: "Chart Analysis" },
    { href: "/portfolio", label: "Portfolio" },
    { href: "/alerts", label: "Alerts" },
    { href: "/pricing", label: "Pricing" },
];

export default function Navbar() {
    const path = usePathname();
    const [searchFocused, setSearchFocused] = useState(false);

    return (
        <nav
            className="navbar-glass flex justify-between items-center w-full px-6 h-14 z-50 fixed top-0"
        >
            {/* Left: Logo + Links */}
            <div className="flex items-center gap-8">
                <Link href="/" className="flex items-center gap-2.5 group">
                    {/* Logo mark */}
                    <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center relative overflow-hidden"
                        style={{
                            background: "linear-gradient(135deg, rgba(0,229,160,0.2) 0%, rgba(124,107,254,0.2) 100%)",
                            border: "1px solid rgba(0,229,160,0.3)",
                        }}
                    >
                        <span
                            className="material-symbols-outlined"
                            style={{ fontSize: 16, color: "#00e5a0", fontVariationSettings: "'FILL' 1" }}
                        >
                            psychology
                        </span>
                        <div
                            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                            style={{ background: "radial-gradient(circle, rgba(0,229,160,0.15), transparent)" }}
                        />
                    </div>
                    <span
                        className="text-sm font-bold tracking-tight hidden md:block"
                        style={{ color: "#e8f0ff" }}
                    >
                        Crypto<span style={{ color: "#00e5a0" }}>Vision</span>{" "}
                        <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>AI</span>
                    </span>
                </Link>

                {/* Nav links */}
                <div className="hidden lg:flex gap-1">
                    {navLinks.map((l) => {
                        const active = path === l.href || (l.href !== "/" && path.startsWith(l.href));
                        return (
                            <Link
                                key={l.href}
                                href={l.href}
                                className="relative px-3 py-1.5 text-xs font-medium rounded-lg transition-all"
                                style={{
                                    color: active ? "#00e5a0" : "var(--text-secondary)",
                                    background: active ? "rgba(0,229,160,0.08)" : "transparent",
                                }}
                                onMouseEnter={(e) => {
                                    if (!active) (e.currentTarget as HTMLElement).style.color = "#e8f0ff";
                                    if (!active) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)";
                                }}
                                onMouseLeave={(e) => {
                                    if (!active) (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)";
                                    if (!active) (e.currentTarget as HTMLElement).style.background = "transparent";
                                }}
                            >
                                {active && (
                                    <span
                                        className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-4 h-0.5 rounded-full"
                                        style={{ background: "var(--primary)", boxShadow: "0 0 8px var(--primary)" }}
                                    />
                                )}
                                {l.label}
                            </Link>
                        );
                    })}
                </div>
            </div>

            {/* Right: Search + Actions */}
            <div className="flex items-center gap-2">
                {/* Search */}
                <div
                    className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all"
                    style={{
                        background: searchFocused ? "rgba(0,229,160,0.05)" : "rgba(255,255,255,0.04)",
                        border: searchFocused ? "1px solid rgba(0,229,160,0.25)" : "1px solid rgba(255,255,255,0.07)",
                        boxShadow: searchFocused ? "0 0 0 3px rgba(0,229,160,0.06)" : "none",
                        transition: "all 0.2s",
                    }}
                >
                    <span
                        className="material-symbols-outlined"
                        style={{ fontSize: 15, color: searchFocused ? "#00e5a0" : "var(--text-muted)" }}
                    >
                        search
                    </span>
                    <input
                        className="bg-transparent border-none outline-none text-xs w-36"
                        placeholder="Search assets…"
                        style={{ color: "var(--text-primary)" }}
                        onFocus={() => setSearchFocused(true)}
                        onBlur={() => setSearchFocused(false)}
                    />
                    <kbd
                        className="text-[9px] px-1.5 py-0.5 rounded font-mono"
                        style={{
                            background: "rgba(255,255,255,0.06)",
                            color: "var(--text-muted)",
                            border: "1px solid rgba(255,255,255,0.08)",
                        }}
                    >
                        ⌘K
                    </kbd>
                </div>

                {/* Status indicator */}
                <div
                    className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg"
                    style={{ background: "rgba(0,229,160,0.06)", border: "1px solid rgba(0,229,160,0.12)" }}
                >
                    <span className="live-dot" />
                    <span className="text-[9px] font-mono font-bold uppercase tracking-widest" style={{ color: "#00e5a0" }}>
                        Live
                    </span>
                </div>

                {/* Notification */}
                <button
                    className="relative w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.07)")}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)")}
                >
                    <span className="material-symbols-outlined" style={{ fontSize: 18, color: "var(--text-secondary)" }}>
                        notifications
                    </span>
                    <span
                        className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full"
                        style={{ background: "#00e5a0", boxShadow: "0 0 6px #00e5a0" }}
                    />
                </button>

                {/* Settings */}
                <button
                    className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.07)")}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)")}
                >
                    <span className="material-symbols-outlined" style={{ fontSize: 18, color: "var(--text-secondary)" }}>
                        settings
                    </span>
                </button>

                {/* Avatar */}
                <div className="relative">
                    <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold cursor-pointer transition-all"
                        style={{
                            background: "linear-gradient(135deg, rgba(0,229,160,0.2), rgba(124,107,254,0.2))",
                            border: "1px solid rgba(0,229,160,0.3)",
                            color: "#00e5a0",
                        }}
                    >
                        I
                    </div>
                    {/* Tier badge */}
                    <span
                        className="absolute -bottom-1 -right-1 text-[7px] font-bold px-1 rounded"
                        style={{ background: "var(--gold)", color: "#000", lineHeight: "14px" }}
                    >
                        T3
                    </span>
                </div>
            </div>
        </nav>
    );
}
