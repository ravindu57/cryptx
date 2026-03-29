"use client";
import { useEffect, useState } from "react";
import { fmtPrice, type CoinMarket } from "@/lib/api/coingecko";

export default function Ticker() {
    const [coins, setCoins] = useState<CoinMarket[]>([]);

    useEffect(() => {
        let mounted = true;
        const load = async () => {
            try {
                const res = await fetch("/api/markets?page=1&per_page=20");
                const data = await res.json();
                if (mounted && Array.isArray(data)) {
                    setCoins(data);
                }
            } catch { }
        };
        load();
        const interval = setInterval(load, 1000);
        return () => { mounted = false; clearInterval(interval); };
    }, []);

    const items = coins.length
        ? coins
        : [
            { symbol: "BTC", current_price: 64231, price_change_percentage_24h: 2.41 },
            { symbol: "ETH", current_price: 3452,  price_change_percentage_24h: -0.82 },
            { symbol: "SOL", current_price: 145.88, price_change_percentage_24h: 5.12 },
            { symbol: "BNB", current_price: 412,   price_change_percentage_24h: 1.3 },
            { symbol: "ADA", current_price: 0.42,  price_change_percentage_24h: -2.1 },
            { symbol: "DOGE", current_price: 0.15, price_change_percentage_24h: 3.7 },
            { symbol: "AVAX", current_price: 38.2, price_change_percentage_24h: -1.2 },
        ].map((c) => ({
            ...c, id: c.symbol, name: c.symbol, image: "",
            market_cap: 0, market_cap_rank: 0, total_volume: 0,
            high_24h: 0, low_24h: 0, circulating_supply: 0, ath: 0, atl: 0,
        }));

    const tickerContent = items.map((c, i) => {
        const isUp = (c.price_change_percentage_24h ?? 0) >= 0;
        return (
            <span
                key={`${c.symbol}-${i}`}
                className="inline-flex items-center gap-2 mr-10"
            >
                <span
                    className="text-[10px] font-bold font-mono"
                    style={{ color: "var(--text-secondary)" }}
                >
                    {c.symbol?.toUpperCase()}
                </span>
                <span
                    className="text-[11px] font-mono font-semibold"
                    style={{ color: "var(--text-primary)" }}
                >
                    {fmtPrice(c.current_price)}
                </span>
                <span
                    className="text-[10px] font-mono font-bold flex items-center gap-0.5"
                    style={{ color: isUp ? "#00e5a0" : "#ff7b7b" }}
                >
                    <span style={{ fontSize: 8 }}>{isUp ? "▲" : "▼"}</span>
                    {isUp ? "+" : ""}{c.price_change_percentage_24h?.toFixed(2)}%
                </span>
                <span style={{ color: "rgba(255,255,255,0.08)", fontSize: 10 }}>│</span>
            </span>
        );
    });

    return (
        <div
            className="ticker-glass flex items-center w-full h-8 overflow-hidden fixed z-40"
            style={{ top: "56px" }}
        >
            {/* Live badge */}
            <div
                className="flex items-center gap-1.5 px-3 h-full flex-shrink-0"
                style={{
                    borderRight: "1px solid rgba(255,255,255,0.05)",
                    background: "rgba(0,229,160,0.06)",
                }}
            >
                <span className="live-dot" style={{ width: 5, height: 5 }} />
                <span
                    className="font-mono text-[9px] uppercase tracking-widest font-bold"
                    style={{ color: "#00e5a0" }}
                >
                    Live
                </span>
            </div>

            <div className="ticker-wrap flex-1">
                <div className="ticker-inner">
                    {tickerContent}
                    {tickerContent}
                </div>
            </div>

            {/* Right badge */}
            <div
                className="flex-shrink-0 px-3 h-full flex items-center"
                style={{
                    borderLeft: "1px solid rgba(255,255,255,0.05)",
                    background: "rgba(244,196,48,0.04)",
                }}
            >
                <span
                    className="font-mono text-[9px] uppercase tracking-widest"
                    style={{ color: "#f4c430" }}
                >
                    Fear &amp; Greed: <strong>65</strong> · Greed
                </span>
            </div>
        </div>
    );
}
