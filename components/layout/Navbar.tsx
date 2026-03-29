"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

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

    return (
        <nav
            className="flex justify-between items-center w-full px-10 h-16 z-50 fixed top-0"
            style={{ background: "#0b1326", borderBottom: "1px solid rgba(69,70,77,0.15)" }}
        >
            <div className="flex items-center gap-8">
                <Link href="/" className="text-xl font-bold tracking-tighter" style={{ color: "#4edea3" }}>
                    CryptoVision AI
                </Link>
                <div className="hidden md:flex gap-6">
                    {navLinks.map((l) => (
                        <Link
                            key={l.href}
                            href={l.href}
                            className="text-sm font-medium transition-colors"
                            style={{
                                color: path === l.href ? "#4edea3" : "#dae2fd",
                                borderBottom: path === l.href ? "2px solid #4edea3" : "none",
                                paddingBottom: path === l.href ? "2px" : "0",
                            }}
                        >
                            {l.label}
                        </Link>
                    ))}
                </div>
            </div>
            <div className="flex items-center gap-4">
                <div
                    className="hidden md:flex items-center px-3 py-1.5 rounded-sm"
                    style={{ background: "#131b2e" }}
                >
                    <span className="material-symbols-outlined text-sm mr-2" style={{ color: "#adc6ff", fontSize: 16 }}>
                        search
                    </span>
                    <input
                        className="bg-transparent border-none focus:outline-none text-xs w-40"
                        placeholder="Search Assets..."
                        style={{ color: "#c6c6cd" }}
                    />
                </div>
                <button className="p-2 rounded-full transition-all hover:bg-[#222a3d]">
                    <span className="material-symbols-outlined" style={{ color: "#adc6ff", fontSize: 22 }}>
                        notifications
                    </span>
                </button>
                <button className="p-2 rounded-full transition-all hover:bg-[#222a3d]">
                    <span className="material-symbols-outlined" style={{ color: "#adc6ff", fontSize: 22 }}>
                        settings
                    </span>
                </button>
                <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                    style={{ background: "#222a3d", color: "#4edea3", border: "1px solid rgba(69,70,77,0.3)" }}
                >
                    I
                </div>
            </div>
        </nav>
    );
}
