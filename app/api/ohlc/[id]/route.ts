import { NextResponse } from "next/server";
import { getBinanceKlines, SYMBOL_MAP, BINANCE_SYMBOL_TO_NAME } from "@/lib/api/binance";

// Map days to Binance interval and limit
function daysToInterval(days: number): { interval: string; limit: number } {
    if (days <= 1) return { interval: "1m", limit: 1440 }; // 1 minute candles
    if (days <= 7) return { interval: "5m", limit: 2016 }; // 5 minute candles
    if (days <= 30) return { interval: "15m", limit: 2880 }; // 15 minute candles
    if (days <= 90) return { interval: "1h", limit: 2160 }; // 1 hour candles
    return { interval: "4h", limit: 1095 }; // 4 hour candles for longer periods
}

export async function GET(
    req: Request,
    { params }: { params: { id: string } }
) {
    const { id } = params;
    const { searchParams } = new URL(req.url);
    const days = parseInt(searchParams.get("days") || "30");

    try {
        // Find the Binance symbol for this coin
        const binanceSymbol = SYMBOL_MAP[id];
        if (!binanceSymbol) {
            return NextResponse.json(
                { error: `Coin not supported: ${id}` },
                { status: 404 }
            );
        }

        // Get OHLC data from Binance
        const { interval, limit } = daysToInterval(days);
        const klines = await getBinanceKlines(binanceSymbol, interval, limit);

        // Convert to OHLCVPoint format with proper timestamp
        const ohlc = klines.map((k) => ({
            time: Math.floor(k.closeTime / 1000), // Convert to seconds
            open: parseFloat(k.open),
            high: parseFloat(k.high),
            low: parseFloat(k.low),
            close: parseFloat(k.close),
            volume: parseFloat(k.volume),
        }));

        return NextResponse.json({
            data: ohlc,
            symbol: binanceSymbol,
            coin: id,
            count: ohlc.length,
        });
    } catch (err) {
        console.error("[/api/ohlc]", err);
        return NextResponse.json({ error: "Failed to fetch OHLC data" }, { status: 500 });
    }
}

