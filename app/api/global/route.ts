import { NextResponse } from "next/server";
import { getAllBinanceTickers } from "@/lib/api/binance";

export async function GET() {
    try {
        let tickers: any[] = [];
        try {
            tickers = await getAllBinanceTickers();
        } catch (err) {
            console.error("[/api/global] Failed to fetch all tickers:", err);
        }

        if (!Array.isArray(tickers) || tickers.length === 0) {
            // Return safe fallback data
            return NextResponse.json({
                data: {
                    total_market_cap: { usd: 0 },
                    total_volume: { usd: 0 },
                    market_cap_percentage: { btc: 0 },
                    market_cap_change_percentage_24h_usd: 0,
                    active_cryptocurrencies: 0,
                    markets: 0,
                },
            });
        }

        // Calculate global volume from top USDT pairs
        let totalVolume = 0;
        let btcVolume = 0;

        tickers.forEach((t) => {
            if (t && t.symbol && typeof t.quoteAssetVolume === "string") {
                const volume = parseFloat(t.quoteAssetVolume) || 0;
                totalVolume += volume;

                if (t.symbol === "BTCUSDT") {
                    btcVolume = volume;
                }
            }
        });

        // Estimate BTC dominance as % of total volume
        const btcDominance = totalVolume > 0 ? (btcVolume / totalVolume) * 100 : 0;

        // Get BTC price for rough market cap estimation
        const btcTicker = tickers.find((t) => t && t.symbol === "BTCUSDT");
        const btcPrice = btcTicker ? parseFloat(btcTicker.lastPrice) : 40000;

        // Rough estimate: use 21M BTC supply
        const estimatedBTCMarketCap = btcPrice * 21000000;

        const response = {
            data: {
                total_market_cap: { usd: estimatedBTCMarketCap * (100 / (btcDominance || 50)) },
                total_volume: { usd: totalVolume },
                market_cap_percentage: { btc: btcDominance },
                market_cap_change_percentage_24h_usd: 0,
                active_cryptocurrencies: tickers.length,
                markets: tickers.length,
            },
        };

        return NextResponse.json(response);
    } catch (err) {
        console.error("[/api/global]", err);
        // Return safe fallback on error
        return NextResponse.json({
            data: {
                total_market_cap: { usd: 0 },
                total_volume: { usd: 0 },
                market_cap_percentage: { btc: 0 },
                market_cap_change_percentage_24h_usd: 0,
                active_cryptocurrencies: 0,
                markets: 0,
            },
        });
    }
}
