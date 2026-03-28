// CryptoVision AI — Coinranking API client
// API Key: coinranking7c6b46e83f66791bf255315388d07d015e41bf8b68f4ed1b

export const COINRANKING_KEY = "coinranking7c6b46e83f66791bf255315388d07d015e41bf8b68f4ed1b";
export const COINRANKING_BASE = "https://api.coinranking.com/v2";

export const CR_HEADERS = {
    "x-access-token": COINRANKING_KEY,
    "Content-Type": "application/json",
};

// ─── Known UUID map (slug → Coinranking UUID) ────────────────────────────────
// Used so /coin/[id] pages (CoinGecko-style slugs) resolve to Coinranking UUIDs
export const SLUG_TO_UUID: Record<string, string> = {
    bitcoin: "Qwsogvtv82FCd",
    ethereum: "razxDUgYGNAdQ",
    tether: "HIVsRcGKkPFtW",
    bnb: "WcwrkfNI4FUAe",
    "binancecoin": "WcwrkfNI4FUAe",
    xrp: "-l8Mn2pVlRs-p",
    "usd-coin": "aKzUVe4Hh_CON",
    solana: "zNZHO_Sjf",
    "cardano": "qzawljRxB5bYu",
    "dogecoin": "a91GCGd_u96cF",
    polkadot: "FEbS54wxo4oIl",
    "shiba-inu": "xz24e0BjL",
    "tron": "qUhEFk1I61atv",
    "avalanche-2": "dvUj0CzDZ",
    "chainlink": "pVYXb4sByfd1A",
    "litecoin": "D7B1x_ksdjd66",
    "dai": "MoTuySvg7",
    "uniswap": "_H5FVG9iW",
    "bitcoin-cash": "ZlZpzOJo43mIo",
    "stellar": "f3iaFeCKEmkaZ",
    "monero": "3mVx2FX_iJFp5",
    "ethereum-classic": "hnfQfsYfeIGUQ",
    "cosmos": "Dz5q3tZBGs",
    "filecoin": "ymQub4fuB",
    "aptos": "2ouEs4h3oeT_z",
    "hedera-hashgraph": "eLprTc1Xqy9",
    "internet-computer": "hnfQfsYfeIGUQ",
    "vechain": "FEbS54wxo4oIl",
    "near": "DCrsaMv68",
    "near-protocol": "DCrsaMv68",
};

// ─── Reverse map: UUID → slug   ───────────────────────────────────────────────
export const UUID_TO_SLUG: Record<string, string> = Object.fromEntries(
    Object.entries(SLUG_TO_UUID).map(([slug, uuid]) => [uuid, slug])
);

// ─── Helper: fetch from Coinranking ──────────────────────────────────────────
export async function crFetch<T>(path: string, revalidate = 30): Promise<T> {
    const res = await fetch(`${COINRANKING_BASE}${path}`, {
        headers: CR_HEADERS,
        next: { revalidate },
    });
    if (!res.ok) throw new Error(`Coinranking API error: ${res.status}`);
    return res.json();
}

// ─── Coinranking response types ──────────────────────────────────────────────
export interface CRCoin {
    uuid: string;
    symbol: string;
    name: string;
    color: string;
    iconUrl: string;
    marketCap: string;
    price: string;
    listedAt: number;
    tier: number;
    change: string;
    rank: number;
    sparkline: (string | null)[];
    allTimeHigh: { price: string; timestamp: number };
    lowVolume: boolean;
    coinrankingUrl: string;
    "24hVolume": string;
    btcPrice: string;
}

export interface CRStats {
    total: number;
    totalCoins: number;
    totalMarkets: number;
    totalExchanges: number;
    totalMarketCap: string;
    total24hVolume: string;
}

export interface CRCoinDetail extends CRCoin {
    description: string;
    websiteUrl: string;
    links: { name: string; type: string; url: string }[];
    supply: { confirmed: boolean; supplyAt: number; max: string | null; total: string; circulating: string };
}

// ─── Map Coinranking coin → our CoinMarket shape ─────────────────────────────
export function mapCRCoin(c: CRCoin, rank: number) {
    const slug = UUID_TO_SLUG[c.uuid] || c.name.toLowerCase().replace(/\s+/g, "-");
    const price = parseFloat(c.price) || 0;
    const marketCap = parseFloat(c.marketCap) || 0;
    const volume24h = parseFloat(c["24hVolume"]) || 0;
    const change24h = parseFloat(c.change) || 0;
    const sparklineRaw = c.sparkline || [];
    const sparklinePrices = sparklineRaw.map((v) => (v ? parseFloat(v) : price)).filter(Boolean);

    return {
        id: slug,
        uuid: c.uuid,                      // Coinranking UUID stored for internal use
        symbol: c.symbol,
        name: c.name,
        image: c.iconUrl,
        current_price: price,
        market_cap: marketCap,
        market_cap_rank: c.rank || rank,
        total_volume: volume24h,
        price_change_percentage_24h: change24h,
        high_24h: Math.max(...sparklinePrices, price) || price * 1.02,
        low_24h: Math.min(...sparklinePrices, price) || price * 0.98,
        circulating_supply: 0,
        ath: parseFloat(c.allTimeHigh?.price || "0") || 0,
        atl: 0,
        sparkline_in_7d: { price: sparklinePrices },
    };
}
