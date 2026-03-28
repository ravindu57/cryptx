const BASE = "https://api.coingecko.com/api/v3";

export interface CoinMarket {
    id: string;
    symbol: string;
    name: string;
    image: string;
    current_price: number;
    market_cap: number;
    market_cap_rank: number;
    total_volume: number;
    price_change_percentage_24h: number;
    price_change_percentage_7d_in_currency?: number;
    high_24h: number;
    low_24h: number;
    circulating_supply: number;
    ath: number;
    atl: number;
    sparkline_in_7d?: { price: number[] };
}

export interface OHLCVPoint {
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume?: number;
}

export interface GlobalData {
    total_market_cap: { usd: number };
    total_volume: { usd: number };
    market_cap_percentage: { btc: number };
    market_cap_change_percentage_24h_usd: number;
}

async function fetchJSON<T>(url: string): Promise<T> {
    const res = await fetch(url, {
        headers: { Accept: "application/json" },
        next: { revalidate: 1 },
    });
    if (!res.ok) throw new Error(`CoinGecko API error: ${res.status}`);
    return res.json();
}

export async function getTopCoins(page = 1, perPage = 50): Promise<CoinMarket[]> {
    // Route through our API proxy which now uses Coinranking
    const base = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    try {
        const res = await fetch(
            `${base}/api/markets?page=${page}&per_page=${perPage}`,
            { next: { revalidate: 30 } }
        );
        if (!res.ok) throw new Error(`Markets API error: ${res.status}`);
        return res.json();
    } catch {
        // Fallback: direct CoinGecko call (no auth needed for basic data)
        return fetchJSON<CoinMarket[]>(
            `${BASE}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${perPage}&page=${page}&sparkline=true&price_change_percentage=24h,7d`
        );
    }
}

export async function getCoinOHLC(id: string, days: number = 7): Promise<OHLCVPoint[]> {
    // Returns [timestamp, open, high, low, close]
    const raw = await fetchJSON<number[][]>(
        `${BASE}/coins/${id}/ohlc?vs_currency=usd&days=${days}`
    );
    return raw.map(([time, open, high, low, close]) => ({
        time: Math.floor(time / 1000),
        open,
        high,
        low,
        close,
    }));
}

export async function getCoinMarketChart(id: string, days: number = 7) {
    return fetchJSON<{ prices: number[][]; total_volumes: number[][] }>(
        `${BASE}/coins/${id}/market_chart?vs_currency=usd&days=${days}&interval=daily`
    );
}

export async function getCoinDetail(id: string) {
    return fetchJSON<{
        id: string;
        name: string;
        symbol: string;
        image: { large: string };
        market_cap_rank: number;
        market_data: {
            current_price: { usd: number };
            price_change_percentage_24h: number;
            price_change_24h: number;
            market_cap: { usd: number };
            total_volume: { usd: number };
            high_24h: { usd: number };
            low_24h: { usd: number };
            ath: { usd: number };
            atl: { usd: number };
            circulating_supply: number;
            total_supply: number;
            market_cap_change_percentage_24h: number;
        };
        description: { en: string };
    }>(`${BASE}/coins/${id}?localization=false&tickers=false&community_data=false&developer_data=false`);
}

export async function getGlobalData(): Promise<{ data: GlobalData }> {
    return fetchJSON<{ data: GlobalData }>(`${BASE}/global`);
}

export function fmt(n: number): string {
    if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
    if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
    if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
    return `$${n.toLocaleString()}`;
}

export function fmtPrice(n: number): string {
    if (n < 0.01) return `$${n.toFixed(6)}`;
    if (n < 1) return `$${n.toFixed(4)}`;
    if (n < 1000) return `$${n.toFixed(2)}`;
    return `$${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
