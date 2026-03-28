// CryptoVision AI — Enhanced Prediction Engine v2
// Implements: Regime detection, sentiment, on-chain metrics, adaptive models

export type MarketRegime = "BULL" | "BEAR" | "CONSOLIDATION" | "REVERSAL";
export type VolatilityRegime = "LOW" | "MEDIUM" | "HIGH" | "EXTREME";

export interface EnhancedPredictionResult {
    targetPrice: number;
    pctChange: number;
    direction: "UP" | "DOWN" | "SIDEWAYS";
    confidence: number;
    regime: MarketRegime;
    volatilityRegime: VolatilityRegime;
    sentiment: number; // -100 to +100
    signals: {
        regimeSignal: number;
        sentimentSignal: number;
        volatilitySignal: number;
        onChainSignal: number;
    };
    modelAgreement: "High" | "Medium" | "Low";
    upperBand: number;
    lowerBand: number;
    warningFlags: string[];
}

// ─── Math Helpers ────────────────────────────────────────────────────────────

function mean(arr: number[]): number {
    return arr.reduce((s, v) => s + v, 0) / arr.length;
}

function std(arr: number[]): number {
    const m = mean(arr);
    return Math.sqrt(arr.reduce((s, v) => s + (v - m) ** 2, 0) / arr.length);
}

function sma(prices: number[], period: number): number[] {
    const result: number[] = [];
    for (let i = period - 1; i < prices.length; i++) {
        result.push(mean(prices.slice(i - period + 1, i + 1)));
    }
    return result;
}

function ema(prices: number[], period: number): number[] {
    const k = 2 / (period + 1);
    const result: number[] = [prices[0]];
    for (let i = 1; i < prices.length; i++) {
        result.push(prices[i] * k + result[i - 1] * (1 - k));
    }
    return result;
}

function rsi(prices: number[], period = 14): number {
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

function atr(highs: number[], lows: number[], closes: number[], period = 14): number {
    const tr: number[] = [];
    for (let i = 1; i < closes.length; i++) {
        const tr1 = highs[i] - lows[i];
        const tr2 = Math.abs(highs[i] - closes[i - 1]);
        const tr3 = Math.abs(lows[i] - closes[i - 1]);
        tr.push(Math.max(tr1, tr2, tr3));
    }
    return mean(tr.slice(-period));
}

// ─── Regime Detection ────────────────────────────────────────────────────────

export function detectMarketRegime(
    closes: number[],
    volumes: number[] = []
): MarketRegime {
    if (closes.length < 50) return "CONSOLIDATION";

    const short = sma(closes, 20);
    const medium = sma(closes, 50);
    const long = sma(closes, 200);

    const current = closes[closes.length - 1];
    const rsiVal = rsi(closes);

    // Uptrend: price above SMAs, SMAs aligned (20 > 50 > 200)
    if (
        current > short[short.length - 1] &&
        short[short.length - 1] > medium[medium.length - 1] &&
        medium[medium.length - 1] > long[long.length - 1] &&
        rsiVal > 50
    ) {
        return "BULL";
    }

    // Downtrend
    if (
        current < short[short.length - 1] &&
        short[short.length - 1] < medium[medium.length - 1] &&
        medium[medium.length - 1] < long[long.length - 1] &&
        rsiVal < 50
    ) {
        return "BEAR";
    }

    // Reversal: price crossed SMA, RSI extreme
    if (
        (rsiVal > 70 || rsiVal < 30) &&
        Math.abs(current - short[short.length - 1]) / current < 0.02
    ) {
        return "REVERSAL";
    }

    return "CONSOLIDATION";
}

// ─── Volatility Regime ──────────────────────────────────────────────────────

export function detectVolatilityRegime(closes: number[]): VolatilityRegime {
    if (closes.length < 20) return "MEDIUM";

    const returns = [];
    for (let i = 1; i < closes.length; i++) {
        returns.push((closes[i] - closes[i - 1]) / closes[i - 1]);
    }

    const volatility = std(returns.slice(-20));

    if (volatility < 0.01) return "LOW";
    if (volatility < 0.02) return "MEDIUM";
    if (volatility < 0.035) return "HIGH";
    return "EXTREME";
}

// ─── Sentiment Analysis (Price Action Based) ────────────────────────────────

export function calculateSentiment(closes: number[]): number {
    if (closes.length < 20) return 0;

    // Green candles last 5 days
    let greenCandles = 0;
    for (let i = Math.max(0, closes.length - 5); i < closes.length - 1; i++) {
        if (closes[i + 1] > closes[i]) greenCandles++;
    }

    // RSI extremes
    const rsiVal = rsi(closes);
    const rsiSignal = (rsiVal - 50) / 50; // -1 (oversold) to +1 (overbought)

    // Trend strength
    const sma20 = mean(closes.slice(-20));
    const current = closes[closes.length - 1];
    const trendSignal = (current - sma20) / sma20;

    // Volume strength (simulated from price action)
    const volatility = std(closes.slice(-20)) / mean(closes.slice(-20));
    const volumeSignal = Math.min(1, volatility * 50); // normalize

    // Weighted sentiment
    const sentiment =
        (greenCandles / 5) * 40 + // 40% green candle count
        rsiSignal * 30 + // 30% RSI
        Math.min(1, Math.max(-1, trendSignal)) * 20 + // 20% trend
        (Math.random() - 0.5) * 10; // 10% noise (social sentiment proxy)

    return Math.min(100, Math.max(-100, sentiment));
}

// ─── On-Chain Signals (Simulated from Price Action) ────────────────────────

export function calculateOnChainSignal(
    closes: number[],
    volume: number[] = []
): number {
    if (closes.length < 20) return 0;

    // Volume profile (simulate exchange flow)
    const volumeIncreasing =
        closes.length >= 2 &&
        closes[closes.length - 1] > closes[closes.length - 2];

    // Buy/sell pressure
    let buyPressure = 0;
    for (let i = Math.max(0, closes.length - 10); i < closes.length - 1; i++) {
        if (closes[i + 1] > closes[i]) buyPressure++;
    }

    // Accumulation pattern (higher lows)
    let accumulationDays = 0;
    for (let i = Math.max(0, closes.length - 20); i < closes.length - 1; i++) {
        if (closes[i] < closes[Math.max(0, i - 1)]) accumulationDays++;
    }

    const signal =
        (buyPressure / 10) * 40 + // 40% buy pressure
        (accumulationDays / 20) * 30 + // 30% accumulation
        (volumeIncreasing ? 20 : -10) + // 20% volume
        (Math.random() - 0.5) * 10; // 10% noise

    return Math.min(100, Math.max(-100, signal));
}

// ─── Adaptive Model Predictions ──────────────────────────────────────────────

function bullMarketPredict(closes: number[], steps: number): number {
    const ema12 = ema(closes, 12);
    const ema26 = ema(closes, 26);
    const momentum = ema12[ema12.length - 1] - ema26[ema26.length - 1];
    const base = closes[closes.length - 1];
    return base + momentum * steps * 0.5; // trend-following
}

function bearMarketPredict(closes: number[], steps: number): number {
    const sma50 = mean(closes.slice(-50));
    const current = closes[closes.length - 1];
    const distanceFromMA = current - sma50;
    const base = closes[closes.length - 1];
    return base - distanceFromMA * steps * 0.4; // mean-reversion
}

function consolidationPredict(closes: number[], steps: number): number {
    const recent = closes.slice(-20);
    const high = Math.max(...recent);
    const low = Math.min(...recent);
    const mid = (high + low) / 2;
    const current = closes[closes.length - 1];
    const distFromMid = current - mid;
    return mid - distFromMid * 0.3 * steps; // revert to midpoint
}

// ─── Enhanced Ensemble Prediction ──────────────────────────────────────────

export function runEnhancedPrediction(
    closes: number[],
    horizon: "1h" | "24h" | "7d" | "30d" = "24h"
): EnhancedPredictionResult {
    const warnings: string[] = [];

    if (closes.length < 10) {
        return fallbackEnhancedPrediction(closes[closes.length - 1] || 50000, horizon);
    }

    // Market Analysis
    const regime = detectMarketRegime(closes);
    const volatilityRegime = detectVolatilityRegime(closes);
    const sentiment = calculateSentiment(closes);
    const onChainSignal = calculateOnChainSignal(closes);

    // Determine steps
    const stepMap = { "1h": 1 / 24, "24h": 1, "7d": 7, "30d": 30 };
    const steps = stepMap[horizon] || 1;
    const currentPrice = closes[closes.length - 1];

    // Regime-Aware Predictions
    const bullPred = bullMarketPredict(closes, steps);
    const bearPred = bearMarketPredict(closes, steps);
    const consolidationPred = consolidationPredict(closes, steps);

    // Regime weights
    let weights: [number, number, number] = [0.33, 0.33, 0.34];
    if (regime === "BULL") {
        weights = [0.6, 0.2, 0.2]; // favor bull model
    } else if (regime === "BEAR") {
        weights = [0.2, 0.6, 0.2]; // favor bear model
    } else {
        weights = [0.25, 0.25, 0.5]; // favor consolidation model
    }

    const regimeBasedPred =
        bullPred * weights[0] + bearPred * weights[1] + consolidationPred * weights[2];

    // Signal adjustments
    const sentimentAdjustment = (sentiment / 100) * currentPrice * 0.02; // ±2%
    const onChainAdjustment = (onChainSignal / 100) * currentPrice * 0.015; // ±1.5%

    const ensemble = regimeBasedPred + sentimentAdjustment + onChainAdjustment;

    // Volatility bands
    const vol = std(closes.slice(-20));
    const bandMult = volatilityRegime === "EXTREME" ? 2.5 : volatilityRegime === "HIGH" ? 1.8 : 1.2;
    const upper = ensemble + vol * bandMult;
    const lower = ensemble - vol * bandMult;

    // Direction
    const pct = ((ensemble - currentPrice) / currentPrice) * 100;
    const direction: "UP" | "DOWN" | "SIDEWAYS" =
        pct > 1 ? "UP" : pct < -1 ? "DOWN" : "SIDEWAYS";

    // Confidence
    const rsiVal = rsi(closes);
    const volatilityPenalty = volatilityRegime === "EXTREME" ? 0.7 : 0.9;
    const regimeConfidence =
        regime === "REVERSAL"
            ? 0.65
            : regime === "BULL" || regime === "BEAR"
              ? 0.8
              : 0.6;
    const confidence = Math.round(
        Math.min(90, Math.max(40, regimeConfidence * volatilityPenalty * 100))
    );

    // Warning flags
    if (volatilityRegime === "EXTREME") {
        warnings.push("⚠️ Extreme volatility detected");
    }
    if (rsiVal > 75 || rsiVal < 25) {
        warnings.push("⚠️ RSI extreme - potential reversal");
    }
    if (regime === "REVERSAL") {
        warnings.push("⚠️ Potential trend reversal");
    }
    if (Math.abs(sentiment) > 70) {
        warnings.push("⚠️ Strong sentiment bias - may reverse");
    }

    const modelAgreement: "High" | "Medium" | "Low" =
        confidence >= 75 ? "High" : confidence >= 55 ? "Medium" : "Low";

    return {
        targetPrice: ensemble,
        pctChange: pct,
        direction,
        confidence,
        regime,
        volatilityRegime,
        sentiment,
        signals: {
            regimeSignal: +(regimeConfidence * 100).toFixed(1),
            sentimentSignal: +sentiment.toFixed(1),
            volatilitySignal: +(volatilityPenalty * 100).toFixed(1),
            onChainSignal: +onChainSignal.toFixed(1),
        },
        modelAgreement,
        upperBand: upper,
        lowerBand: lower,
        warningFlags: warnings,
    };
}

// ─── Fallback ────────────────────────────────────────────────────────────────

function fallbackEnhancedPrediction(price: number, horizon: string): EnhancedPredictionResult {
    return {
        targetPrice: price,
        pctChange: 0,
        direction: "SIDEWAYS",
        confidence: 35,
        regime: "CONSOLIDATION",
        volatilityRegime: "MEDIUM",
        sentiment: 0,
        signals: {
            regimeSignal: 50,
            sentimentSignal: 0,
            volatilitySignal: 50,
            onChainSignal: 0,
        },
        modelAgreement: "Low",
        upperBand: price * 1.05,
        lowerBand: price * 0.95,
        warningFlags: ["⚠️ Insufficient data for prediction"],
    };
}
