import { NextResponse } from "next/server";
import { getBinanceTicker, SYMBOL_MAP } from "@/lib/api/binance";

export async function GET(
    _req: Request,
    { params }: { params: { id: string } }
) {
    const { id } = params;

    try {
        // Resolve slug → Binance symbol
        const binanceSymbol = SYMBOL_MAP[id];
        if (!binanceSymbol) {
            return NextResponse.json(
                {
                    id,
                    name: id,
                    symbol: id.toUpperCase(),
                    market_data: {
                        current_price: { usd: 0 },
                        price_change_percentage_24h: 0,
                        price_change_24h: 0,
                        market_cap: { usd: 0 },
                        total_volume: { usd: 0 },
                    },
                    error: `Coin ${id} not supported`,
                }
            );
        }

        let ticker: any = null;
        try {
            ticker = await getBinanceTicker(binanceSymbol);
        } catch (err) {
            console.error("[/api/coin] Failed to fetch ticker:", err);
        }

        if (!ticker) {
            // Return fallback data
            return NextResponse.json({
                id,
                name: binanceSymbol.replace("USDT", ""),
                symbol: binanceSymbol.replace("USDT", ""),
                market_data: {
                    current_price: { usd: 0 },
                    price_change_percentage_24h: 0,
                    price_change_24h: 0,
                    market_cap: { usd: 0 },
                    total_volume: { usd: 0 },
                },
            });
        }

        const price = parseFloat(ticker.lastPrice || "0") || 0;
        const priceChange24h = parseFloat(ticker.priceChangePercent || "0") || 0;
        const high24h = parseFloat(ticker.highPrice || "0") || 0;
        const low24h = parseFloat(ticker.lowPrice || "0") || 0;

        // Map to the shape coin/[id]/page.tsx expects (CoinGecko-style)
        const mapped = {
            id,
            name: binanceSymbol.replace("USDT", ""),
            symbol: binanceSymbol.replace("USDT", ""),
            image: { large: "", small: "", thumb: "" },
            market_cap_rank: 0,
            description: { en: `${id} cryptocurrency - data from Binance` },
            links: { homepage: [] },
            market_data: {
                current_price: { usd: price },
                price_change_percentage_24h: priceChange24h,
                price_change_24h: price * (priceChange24h / 100),
                market_cap: { usd: 0 },
                total_volume: { usd: parseFloat(ticker.quoteAssetVolume || "0") || 0 },
                high_24h: { usd: high24h },
                low_24h: { usd: low24h },
                ath: { usd: 0 },
                atl: { usd: 0 },
                circulating_supply: 0,
                total_supply: 0,
                max_supply: null,
                market_cap_change_percentage_24h: 0,
            },
        };

        return NextResponse.json(mapped);
    } catch (err) {
        console.error("[/api/coin]", err);
        return NextResponse.json({
            id: params.id,
            name: params.id,
            symbol: params.id.toUpperCase(),
            market_data: {
                current_price: { usd: 0 },
                price_change_percentage_24h: 0,
                price_change_24h: 0,
            },
        });
    }
}
