// Binance API client - Free, no auth required, 1200 req/min limit
const BINANCE_BASE = "https://api.binance.com/api/v3";

export interface BinanceTicker {
    symbol: string;
    priceChange: string;
    priceChangePercent: string;
    weightedAvgPrice: string;
    prevClosePrice: string;
    lastPrice: string;
    lastQty: string;
    bidPrice: string;
    bidQty: string;
    askPrice: string;
    askQty: string;
    openPrice: string;
    highPrice: string;
    lowPrice: string;
    volume: string;
    quoteAsset: string;
    quoteAssetVolume: string;
    openTime: number;
    closeTime: number;
    firstId: number;
    lastId: number;
    count: number;
}

export interface BinanceKline {
    openTime: number;
    open: string;
    high: string;
    low: string;
    close: string;
    volume: string;
    closeTime: number;
    quoteAssetVolume: string;
    numberOfTrades: number;
    takerBuyBaseAssetVolume: string;
    takerBuyQuoteAssetVolume: string;
    ignore: string;
}

// Fetch from Binance with default 1 second cache and retry logic
async function binanceFetch<T>(endpoint: string, revalidate = 1, retries = 3): Promise<T> {
    let lastError: Error | null = null;

    for (let i = 0; i < retries; i++) {
        try {
            const res = await fetch(`${BINANCE_BASE}${endpoint}`, {
                headers: {
                    "Content-Type": "application/json",
                    "User-Agent":
                        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                    "Accept-Encoding": "gzip, deflate",
                },
                next: { revalidate },
            });

            // If rate limited (418, 429), wait and retry
            if (res.status === 418 || res.status === 429) {
                const delay = Math.min(1000 * Math.pow(2, i), 5000);
                await new Promise((r) => setTimeout(r, delay));
                continue;
            }

            if (!res.ok) throw new Error(`Binance API error: ${res.status}`);
            return res.json();
        } catch (err) {
            lastError = err instanceof Error ? err : new Error(String(err));
            const delay = Math.min(500 * Math.pow(2, i), 3000);
            if (i < retries - 1) {
                await new Promise((r) => setTimeout(r, delay));
            }
        }
    }

    throw lastError || new Error("Binance API fetch failed after retries");
}

// Get 24hr ticker data for specific symbol
export async function getBinanceTicker(symbol: string): Promise<BinanceTicker> {
    return binanceFetch(`/ticker/24hr?symbol=${symbol.toUpperCase()}`);
}

// Get all tickers ranked by volume - used for market data
export async function getAllBinanceTickers(): Promise<BinanceTicker[]> {
    return binanceFetch("/ticker/24hr");
}

// Map known crypto symbols to Binance USDT trading pairs
export const SYMBOL_MAP: Record<string, string> = {
    bitcoin: "BTCUSDT",
    ethereum: "ETHUSDT",
    solana: "SOLUSDT",
    cardano: "ADAUSDT",
    polkadot: "DOTUSDT",
    ripple: "XRPUSDT",
    litecoin: "LTCUSDT",
    dogecoin: "DOGUSDT",
    bnb: "BNBUSDT",
    "binancecoin": "BNBUSDT",
    avalanche: "AVAXUSDT",
    chainlink: "LINKUSDT",
    uniswap: "UNIUSDT",
    aave: "AAVEUSDT",
    tron: "TRXUSDT",
    monero: "XMRUSDT",
    "ethereum-classic": "ETCUSDT",
    cosmos: "ATOMUSDT",
    filecoin: "FILUSDT",
    "hedera-hashgraph": "HBARUSDT",
    "near-protocol": "NEARUSDT",
    aptos: "APTUSDT",
};

// Map Binance symbols back to crypto names
export const BINANCE_SYMBOL_TO_NAME: Record<string, { id: string; name: string; symbol: string }> = {
    BTCUSDT: { id: "bitcoin", name: "Bitcoin", symbol: "BTC" },
    ETHUSDT: { id: "ethereum", name: "Ethereum", symbol: "ETH" },
    SOLUSDT: { id: "solana", name: "Solana", symbol: "SOL" },
    ADAUSDT: { id: "cardano", name: "Cardano", symbol: "ADA" },
    DOTUSDT: { id: "polkadot", name: "Polkadot", symbol: "DOT" },
    XRPUSDT: { id: "ripple", name: "Ripple", symbol: "XRP" },
    LTCUSDT: { id: "litecoin", name: "Litecoin", symbol: "LTC" },
    DOGUSDT: { id: "dogecoin", name: "Dogecoin", symbol: "DOGE" },
    BNBUSDT: { id: "bnb", name: "BNB", symbol: "BNB" },
    AVAXUSDT: { id: "avalanche-2", name: "Avalanche", symbol: "AVAX" },
    LINKUSDT: { id: "chainlink", name: "Chainlink", symbol: "LINK" },
    UNIUSDT: { id: "uniswap", name: "Uniswap", symbol: "UNI" },
    AAVEUSDT: { id: "aave", name: "Aave", symbol: "AAVE" },
    TRXUSDT: { id: "tron", name: "Tron", symbol: "TRX" },
    XMRUSDT: { id: "monero", name: "Monero", symbol: "XMR" },
    ETCUSDT: { id: "ethereum-classic", name: "Ethereum Classic", symbol: "ETC" },
    ATOMUSDT: { id: "cosmos", name: "Cosmos", symbol: "ATOM" },
    FILUSDT: { id: "filecoin", name: "Filecoin", symbol: "FIL" },
    HBARUSDT: { id: "hedera-hashgraph", name: "Hedera", symbol: "HBAR" },
    NEARUSDT: { id: "near-protocol", name: "NEAR Protocol", symbol: "NEAR" },
    APTUSDT: { id: "aptos", name: "Aptos", symbol: "APT" },
};

// Get historical sparkline data (7 days of 1-hour candles for trending)
export async function getBinanceSparkline(symbol: string, days = 7): Promise<number[]> {
    try {
        const klines = await getBinanceKlines(symbol, "1h", days * 24);
        // Extract close prices
        return klines.map((k) => parseFloat(k.close)).filter(Boolean);
    } catch (err) {
        console.error(`[Binance] Failed to fetch sparkline for ${symbol}:`, err);
        return [];
    }
}

// Map Binance ticker to our CoinMarket format
export function mapBinanceTicker(ticker: BinanceTicker, rank: number, marketCap = 0) {
    const symbol = ticker.symbol;
    const coinInfo = BINANCE_SYMBOL_TO_NAME[symbol] || {
        id: symbol.replace("USDT", "").toLowerCase(),
        name: symbol.replace("USDT", ""),
        symbol: symbol.replace("USDT", ""),
    };

    const price = parseFloat(ticker.lastPrice) || 0;
    const priceChange24h = parseFloat(ticker.priceChangePercent) || 0;

    return {
        id: coinInfo.id,
        symbol: coinInfo.symbol,
        name: coinInfo.name,
        image: "", // Binance doesn't provide image URLs, can add fallback later
        current_price: price,
        market_cap: marketCap,
        market_cap_rank: rank,
        total_volume: parseFloat(ticker.quoteAssetVolume) || 0,
        price_change_percentage_24h: priceChange24h,
        price_change_percentage_7d_in_currency: 0, // Not available from Binance 24hr endpoint
        high_24h: parseFloat(ticker.highPrice) || 0,
        low_24h: parseFloat(ticker.lowPrice) || 0,
        circulating_supply: 0, // Not available from Binance
        ath: 0, // Not available from Binance
        atl: 0, // Not available from Binance
        sparkline_in_7d: { price: [] }, // Would need separate historical data
    };
}

// Get OHLC candlestick data for a symbol
export async function getBinanceKlines(
    symbol: string,
    interval = "1h",
    limit = 100
): Promise<BinanceKline[]> {
    const data = await binanceFetch<any[][]>(
        `/klines?symbol=${symbol.toUpperCase()}&interval=${interval}&limit=${limit}`
    );
    return data.map((kline) => ({
        openTime: kline[0],
        open: kline[1],
        high: kline[2],
        low: kline[3],
        close: kline[4],
        volume: kline[5],
        closeTime: kline[6],
        quoteAssetVolume: kline[7],
        numberOfTrades: kline[8],
        takerBuyBaseAssetVolume: kline[9],
        takerBuyQuoteAssetVolume: kline[10],
        ignore: kline[11],
    }));
}

// Get top coins by volume and map to our format
export async function getBinanceTopCoins(limit = 50) {
    try {
        let tickers: BinanceTicker[] = [];

        try {
            tickers = await getAllBinanceTickers();
        } catch (err) {
            console.error(
                "[Binance] getAllBinanceTickers failed, trying individual fetches:",
                err
            );
            // Fallback: fetch popular coins individually
            const symbols = Object.keys(SYMBOL_MAP).slice(
                0,
                Math.min(20, limit)
            );
            const results = await Promise.allSettled(
                symbols.map((slug) =>
                    getBinanceTicker(SYMBOL_MAP[slug]).catch(() => null)
                )
            );
            tickers = results
                .map((r) => (r.status === "fulfilled" ? r.value : null))
                .filter((t): t is BinanceTicker => t !== null);
        }

        if (!Array.isArray(tickers) || tickers.length === 0) {
            console.warn("[Binance] No tickers returned, attempting CoinGecko fallback");
            // Fallback to CoinGecko if Binance fails
            try {
                const response = await fetch(
                    "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=50&page=1&sparkline=true"
                );
                if (response.ok) {
                    const geckoCoins = await response.json();
                    return geckoCoins
                        .slice(0, limit)
                        .map((coin: any, i: number) => ({
                            id: coin.id,
                            symbol: coin.symbol,
                            name: coin.name,
                            image: coin.image || "",
                            current_price: coin.current_price || 0,
                            market_cap: coin.market_cap || 0,
                            market_cap_rank: coin.market_cap_rank || i + 1,
                            total_volume: coin.total_volume || 0,
                            price_change_percentage_24h:
                                coin.price_change_percentage_24h || 0,
                            high_24h: coin.high_24h || 0,
                            low_24h: coin.low_24h || 0,
                            circulating_supply:
                                coin.circulating_supply || 0,
                            ath: coin.ath || 0,
                            atl: coin.atl || 0,
                        }));
                }
            } catch (geckoErr) {
                console.error("[CoinGecko] Fallback also failed:", geckoErr);
            }
            return [];
        }

        // Filter only USDT pairs and sort by volume
        const usdtPairs = tickers
            .filter(
                (t) =>
                    t &&
                    t.symbol &&
                    t.symbol.endsWith("USDT") &&
                    BINANCE_SYMBOL_TO_NAME[t.symbol]
            )
            .sort(
                (a, b) =>
                    parseFloat(b.quoteAssetVolume || "0") -
                    parseFloat(a.quoteAssetVolume || "0")
            )
            .slice(0, limit);

        const result = usdtPairs.map((ticker, i) =>
            mapBinanceTicker(ticker, i + 1)
        );
        return Array.isArray(result) ? result : [];
    } catch (err) {
        console.error("[Binance] Failed to fetch top coins:", err);
        return []; // Return empty array instead of throwing
    }
}
