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
            { symbol: "ETH", current_price: 3452, price_change_percentage_24h: -0.82 },
            { symbol: "SOL", current_price: 145.88, price_change_percentage_24h: 5.12 },
            { symbol: "BNB", current_price: 412, price_change_percentage_24h: 1.3 },
            { symbol: "ADA", current_price: 0.42, price_change_percentage_24h: -2.1 },
        ].map((c) => ({ ...c, id: c.symbol, name: c.symbol, image: "", market_cap: 0, market_cap_rank: 0, total_volume: 0, high_24h: 0, low_24h: 0, circulating_supply: 0, ath: 0, atl: 0 }));

    const tickerContent = items.map((c, i) => (
        <span key={`${c.symbol}-${i}`} className="inline-flex items-center gap-2 mr-8">
            <span className="font-bold" style={{ color: "#dae2fd" }}>{c.symbol?.toUpperCase()}</span>
            <span className="font-mono" style={{ color: "#dae2fd" }}>{fmtPrice(c.current_price)}</span>
            <span
                className="font-mono text-[10px]"
                style={{ color: c.price_change_percentage_24h >= 0 ? "#4edea3" : "#ffb4ab" }}
            >
                {c.price_change_percentage_24h >= 0 ? "+" : ""}
                {c.price_change_percentage_24h?.toFixed(2)}%
            </span>
            <span style={{ color: "#45464d" }}>•</span>
        </span>
    ));

    return (
        <div
            className="flex items-center w-full h-8 overflow-hidden fixed top-16 z-40"
            style={{ background: "#131b2e" }}
        >
            <div className="flex items-center gap-2 mr-4 pl-4 flex-shrink-0" style={{ color: "#adc6ff" }}>
                <span className="material-symbols-outlined" style={{ fontSize: 14 }}>trending_up</span>
                <span className="font-mono text-[10px] uppercase tracking-widest">LIVE</span>
            </div>
            <div className="ticker-wrap flex-1">
                <div className="ticker-inner">
                    {tickerContent}
                    {tickerContent}
                </div>
            </div>
            <div
                className="flex-shrink-0 px-4 font-mono text-[10px] uppercase tracking-widest"
                style={{ color: "#adc6ff" }}
            >
                Fear &amp; Greed: 65 (Greed)
            </div>
        </div>
    );
}
