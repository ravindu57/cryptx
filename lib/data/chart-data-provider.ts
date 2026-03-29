// Chart Data Provider - Robust data fetching with validation and caching
// Ensures 100% accuracy for chart display

import NodeCache from "node-cache";

export interface ChartCandle {
  time: number; // Unix timestamp in seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface ChartData {
  data: ChartCandle[];
  symbol: string;
  coin: string;
  currentPrice: number;
  priceChange: number;
  count: number;
  status: "success" | "error";
  error?: string;
}

// Cache OHLC data for 1 minute
const chartCache = new NodeCache({ stdTTL: 60 });

// ─── Fetch Chart Data with Validation ────────────────────────────────────

export async function fetchChartData(
  coinId: string,
  days: number = 30
): Promise<ChartData> {
  const cacheKey = `chart_${coinId}_${days}`;

  // Check cache first
  const cachedData = chartCache.get(cacheKey);
  if (cachedData) {
    return cachedData as ChartData;
  }

  try {
    const response = await fetch(
      `/api/ohlc/${coinId}?days=${days}`,
      { cache: "no-store" }
    );

    if (!response.ok) {
      throw new Error(`API returned ${response.status}`);
    }

    const rawData = await response.json();

    // Validate data
    if (!rawData.data || !Array.isArray(rawData.data)) {
      throw new Error("Invalid data format from API");
    }

    // Validate each candle
    const validatedData = validateAndNormalizeData(rawData.data);

    if (validatedData.length === 0) {
      throw new Error("No valid candlestick data received");
    }

    const chartData: ChartData = {
      data: validatedData,
      symbol: rawData.symbol || coinId.toUpperCase(),
      coin: rawData.coin || coinId,
      currentPrice: validatedData[validatedData.length - 1].close,
      priceChange:
        ((validatedData[validatedData.length - 1].close -
          validatedData[0].open) /
          validatedData[0].open) *
        100,
      count: validatedData.length,
      status: "success",
    };

    // Cache successful result
    chartCache.set(cacheKey, chartData);

    return chartData;
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Unknown error";
    console.error(`[Chart Data] Error fetching ${coinId}:`, errorMessage);

    return {
      data: [],
      symbol: coinId.toUpperCase(),
      coin: coinId,
      currentPrice: 0,
      priceChange: 0,
      count: 0,
      status: "error",
      error: errorMessage,
    };
  }
}

// ─── Data Validation & Normalization ─────────────────────────────────────

function validateAndNormalizeData(rawData: any[]): ChartCandle[] {
  const validCandles: ChartCandle[] = [];

  for (const item of rawData) {
    try {
      const candle = normalizeCandle(item);
      
      // Validate OHLC order
      if (candle.high < candle.low) {
        console.warn(`[Chart Data] Invalid OHLC: high (${candle.high}) < low (${candle.low})`);
        continue;
      }

      // Ensure OHLC within high/low bounds
      if (candle.open > candle.high || candle.open < candle.low) {
        console.warn(`[Chart Data] Open outside high/low bounds`);
        continue;
      }

      if (candle.close > candle.high || candle.close < candle.low) {
        console.warn(`[Chart Data] Close outside high/low bounds`);
        continue;
      }

      // Validate volume is positive
      candle.volume = Math.max(candle.volume, 0);

      validCandles.push(candle);
    } catch (err) {
      console.warn(`[Chart Data] Skipping invalid candle:`, err);
      continue;
    }
  }

  return validCandles;
}

function normalizeCandle(item: any): ChartCandle {
  // Handle different data formats
  if (Array.isArray(item)) {
    // Array format: [time, open, high, low, close, volume]
    return {
      time: Math.floor(item[0] / 1000), // Ensure seconds
      open: parseFloat(item[1]),
      high: parseFloat(item[2]),
      low: parseFloat(item[3]),
      close: parseFloat(item[4]),
      volume: parseFloat(item[5]) || 0,
    };
  }

  if (typeof item === "object" && item !== null) {
    // Object format: { time, open, high, low, close, volume }
    return {
      time: Math.floor(parseFloat(item.time)),
      open: parseFloat(item.open),
      high: parseFloat(item.high),
      low: parseFloat(item.low),
      close: parseFloat(item.close),
      volume: parseFloat(item.volume) || 0,
    };
  }

  throw new Error(`Unknown data format: ${typeof item}`);
}

// ─── Data Enrichment ────────────────────────────────────────────────────

export function enrichChartData(
  candles: ChartCandle[]
): ChartCandle[] & { sma20?: number[]; ema12?: number[] } {
  if (candles.length === 0) return candles as any;

  const enriched = candles as any;

  // Add 20-period SMA
  if (candles.length >= 20) {
    enriched.sma20 = [];
    for (let i = 19; i < candles.length; i++) {
      const sum = candles
        .slice(i - 19, i + 1)
        .reduce((s: number, c: ChartCandle) => s + c.close, 0);
      enriched.sma20.push(sum / 20);
    }
  }

  // Add 12-period EMA
  if (candles.length >= 12) {
    enriched.ema12 = [];
    const k = 2 / (12 + 1);
    let ema = candles[0].close;

    for (let i = 1; i < candles.length; i++) {
      ema = candles[i].close * k + ema * (1 - k);
      if (i >= 11) enriched.ema12.push(ema);
    }
  }

  return enriched;
}

// ─── Data Quality Check ────────────────────────────────────────────────

export function validateDataQuality(
  candles: ChartCandle[]
): { isValid: boolean; issues: string[] } {
  const issues: string[] = [];

  if (candles.length === 0) {
    issues.push("No candlestick data");
  }

  if (candles.length < 2) {
    issues.push("Less than 2 candles");
  }

  // Check for chronological order
  for (let i = 1; i < candles.length; i++) {
    if (candles[i].time <= candles[i - 1].time) {
      issues.push(`Non-chronological timestamps at index ${i}`);
      break;
    }
  }

  // Check for large price gaps (>50% move in single candle = suspicious)
  for (let i = 1; i < candles.length; i++) {
    const prevClose = candles[i - 1].close;
    const currentOpen = candles[i].open;
    const gapPercent = Math.abs((currentOpen - prevClose) / prevClose) * 100;

    if (gapPercent > 50) {
      issues.push(`Suspicious gap of ${gapPercent.toFixed(2)}% at index ${i}`);
    }
  }

  // Check for zero volumes (might indicate error data)
  const zeroVolCount = candles.filter((c) => c.volume === 0).length;
  if (zeroVolCount > candles.length * 0.1) {
    issues.push(`${zeroVolCount} candles have zero volume`);
  }

  return {
    isValid: issues.length === 0,
    issues,
  };
}

// ─── Confidence Score ──────────────────────────────────────────────────

export function calculateDataConfidence(candles: ChartCandle[]): number {
  if (candles.length === 0) return 0;

  let scorePoints = 0;
  const maxPoints = 5;

  // Good sample size
  if (candles.length >= 100) scorePoints += 1;

  // Chronological order
  let isChronological = true;
  for (let i = 1; i < candles.length; i++) {
    if (candles[i].time <= candles[i - 1].time) {
      isChronological = false;
      break;
    }
  }
  if (isChronological) scorePoints += 1;

  // OHLC within bounds
  let validOHLC = true;
  for (const c of candles) {
    if (c.high < c.low || c.open > c.high || c.open < c.low || c.close > c.high || c.close < c.low) {
      validOHLC = false;
      break;
    }
  }
  if (validOHLC) scorePoints += 1;

  // Has volume data
  const candlesWithVolume = candles.filter((c) => c.volume > 0).length;
  if (candlesWithVolume > candles.length * 0.8) scorePoints += 1;

  // Recent data (last candle within 1 hour)
  const nowSeconds = Math.floor(Date.now() / 1000);
  const lastCandleAge = nowSeconds - candles[candles.length - 1].time;
  if (lastCandleAge < 3600) scorePoints += 1;

  return scorePoints / maxPoints;
}

// ─── Clear Cache ────────────────────────────────────────────────────────

export function clearChartCache(coinId?: string) {
  if (coinId) {
    chartCache.del(`chart_${coinId}_*`);
  } else {
    chartCache.flushAll();
  }
}
