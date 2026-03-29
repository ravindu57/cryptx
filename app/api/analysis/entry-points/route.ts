// API Route: Entry Point Detection
// GET /api/analysis/entry-points?symbol=BTCUSDT&timeframe=4h

import { NextRequest, NextResponse } from 'next/server';
import { scanForEntryPoints, filterHighQualitySetups } from '@/lib/prediction/entry-point-detector';
import { getBinanceKlines } from '@/lib/api/binance';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get('symbol') || 'BTCUSDT';
    const timeframe = (searchParams.get('timeframe') as any) || '4h';
    const minConfidence = parseFloat(searchParams.get('minConfidence') || '0.65');
    const minRiskReward = parseFloat(searchParams.get('minRiskReward') || '1.5');

    // Fetch klines data
    const klines = await getBinanceKlines(symbol, timeframe, 100);

    if (!klines || klines.length === 0) {
      return NextResponse.json(
        { error: `Could not fetch data for ${symbol}` },
        { status: 404 }
      );
    }

    // Extract OHLCV data
    const prices = klines.map((k) => parseFloat(k.close));
    const volumes = klines.map((k) => parseFloat(k.volume));
    const highs = klines.map((k) => parseFloat(k.high));
    const lows = klines.map((k) => parseFloat(k.low));

    // Calculate RSI (simplified)
    const rsi = calculateRSI(prices);
    const macd = calculateMACD(prices);

    // Scan for entry points
    const setups = scanForEntryPoints(symbol, prices, volumes, highs, lows, rsi, macd);

    // Filter high-quality setups
    const filtered = filterHighQualitySetups(setups, minConfidence, minRiskReward);

    return NextResponse.json({
      symbol,
      timeframe,
      timestamp: Date.now(),
      currentPrice: prices[prices.length - 1],
      totalSetups: setups.length,
      qualitySetups: filtered.length,
      setups: filtered.slice(0, 5).map((s) => ({
        id: s.id,
        type: s.setupType,
        entry: parseFloat(s.entryPrice.toFixed(2)),
        stopLoss: parseFloat(s.stopLoss.toFixed(2)),
        target: parseFloat(s.targetPrice.toFixed(2)),
        targets: [
          parseFloat(s.secondaryTarget?.toFixed(2) || '0'),
          parseFloat(s.tertiaryTarget?.toFixed(2) || '0'),
        ].filter((t) => t > 0),
        riskReward: parseFloat(s.riskReward.toFixed(2)),
        confidence: parseFloat(s.confidence.toFixed(2)),
        reasoning: s.reasoning,
        metadata: s.metadata,
      })),
      indicators: {
        rsi: parseFloat(rsi.toFixed(2)),
        macd: {
          value: parseFloat(macd.value.toFixed(6)),
          signal: parseFloat(macd.signal.toFixed(6)),
          histogram: parseFloat(macd.histogram.toFixed(6)),
        },
      },
    });
  } catch (err) {
    console.error('[Entry Points API] Error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 }
    );
  }
}

// ─── Helper: RSI Calculation ───────────────────────────────────────────

function calculateRSI(prices: number[], period = 14): number {
  if (prices.length < period + 1) return 50;

  let gains = 0,
    losses = 0;
  for (let i = prices.length - period; i < prices.length; i++) {
    const diff = prices[i] - prices[i - 1];
    if (diff > 0) gains += diff;
    else losses -= diff;
  }

  const rs = gains / (losses || 1e-9);
  return 100 - 100 / (1 + rs);
}

// ─── Helper: MACD Calculation ──────────────────────────────────────────

function calculateMACD(prices: number[]): {
  value: number;
  signal: number;
  histogram: number;
} {
  const ema12 = calculateEMA(prices, 12);
  const ema26 = calculateEMA(prices, 26);

  const macdLine = ema12[ema12.length - 1] - ema26[ema26.length - 1];
  const macdHistogram = ema12.map((val, i) => val - (ema26[i] || 0));
  const signalLine = calculateEMA(macdHistogram, 9)[
    calculateEMA(macdHistogram, 9).length - 1
  ];

  return {
    value: macdLine,
    signal: signalLine,
    histogram: macdLine - signalLine,
  };
}

// ─── Helper: EMA Calculation ───────────────────────────────────────────

function calculateEMA(prices: number[], period: number): number[] {
  const result: number[] = [prices[0]];
  const multiplier = 2 / (period + 1);

  for (let i = 1; i < prices.length; i++) {
    result.push(prices[i] * multiplier + result[i - 1] * (1 - multiplier));
  }

  return result;
}
