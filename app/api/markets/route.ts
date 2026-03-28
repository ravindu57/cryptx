import { NextResponse } from "next/server";
import { getBinanceTopCoins } from "@/lib/api/binance";

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const perPage = Math.min(parseInt(searchParams.get("per_page") || "50"), 100);
    const page = parseInt(searchParams.get("page") || "1");

    try {
        // Binance API returns all top coins by volume, we paginate in JS
        const allCoins = await getBinanceTopCoins(perPage * page);
        
        if (!Array.isArray(allCoins)) {
            console.error("[/api/markets] Invalid response from getBinanceTopCoins:", allCoins);
            return NextResponse.json([]);
        }
        
        const offset = (page - 1) * perPage;
        const coins = allCoins.slice(offset, offset + perPage);

        return NextResponse.json(coins);
    } catch (err) {
        console.error("[/api/markets]", err);
        return NextResponse.json([]); // Return empty array instead of error object
    }
}
