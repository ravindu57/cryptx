import { NextResponse } from "next/server";
import { getBinanceTopCoins, getBinanceSparkline, SYMBOL_MAP } from "@/lib/api/binance";

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const perPage = Math.min(parseInt(searchParams.get("per_page") || "50"), 100);
    const page = parseInt(searchParams.get("page") || "1");

    try {
        // Binance API returns all top coins by volume, we paginate in JS
        let allCoins = await getBinanceTopCoins(perPage * page);

        if (!Array.isArray(allCoins) || allCoins.length === 0) {
            return NextResponse.json([]);
        }

        // Fetch sparkline data for all coins in parallel
        const coinsWithSparklines = await Promise.all(
            allCoins.map(async (coin) => {
                try {
                    const binanceSymbol = SYMBOL_MAP[coin.id];
                    if (binanceSymbol) {
                        const sparklineData = await getBinanceSparkline(binanceSymbol);
                        return {
                            ...coin,
                            sparkline_in_7d: { price: sparklineData },
                        };
                    }
                } catch (err) {
                    console.error(`[/api/markets] Failed to fetch sparkline for ${coin.id}:`, err);
                }
                return coin;
            })
        );

        const offset = (page - 1) * perPage;
        const coins = coinsWithSparklines.slice(offset, offset + perPage);
        return NextResponse.json(coins);
    } catch (err) {
        console.error("[/api/markets]", err);
        return NextResponse.json([]); // Return empty array instead of error object
    }
}
