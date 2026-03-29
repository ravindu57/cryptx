// Entry Point Detector - Smart Trading Setup Finder
// Identifies high-probability trade setups with specific entry/stop/target levels

export interface TradeSetup {
  id: string;
  symbol: string;
  setupType: string;
  entryPrice: number;
  stopLoss: number;
  targetPrice: number;
  secondaryTarget?: number;
  tertiaryTarget?: number;
  riskReward: number;
  confidence: number;
  reasoning: string;
  timeframe: "5m" | "15m" | "1h" | "4h" | "1d";
  status: "ACTIVE" | "TRIGGERED" | "EXPIRED" | "ANALYZED";
  metadata: {
    rsi: number;
    macdSignal: string;
    volumeProfile: string;
    supportResistance: { support: number[]; resistance: number[] };
  };
}

// ─── High-Probability Setup Scanner ────────────────────────────────────────

export function scanForEntryPoints(
  symbol: string,
  prices: number[],
  volumes: number[],
  highs: number[],
  lows: number[],
  rsi: number,
  macd: { value: number; signal: number; histogram: number }
): TradeSetup[] {
  const setups: TradeSetup[] = [];
  const currentPrice = prices[prices.length - 1];

  // Setup 1: Support Bounce Entry
  const supportSetup = detectSupportBounce(
    symbol,
    prices,
    volumes,
    lows,
    rsi,
    currentPrice
  );
  if (supportSetup) setups.push(supportSetup);

  // Setup 2: Resistance Break Entry
  const resistanceSetup = detectResistanceBreak(
    symbol,
    highs,
    volumes,
    rsi,
    currentPrice
  );
  if (resistanceSetup) setups.push(resistanceSetup);

  // Setup 3: Moving Average Crossover
  const maSetup = detectMAEntry(symbol, prices, currentPrice, volumes);
  if (maSetup) setups.push(maSetup);

  // Setup 4: RSI Divergence Entry
  const rsiSetup = detectRSIDivergence(symbol, prices, rsi, currentPrice);
  if (rsiSetup) setups.push(rsiSetup);

  // Setup 5: Volume Stack Entry
  const volumeSetup = detectVolumeStackEntry(
    symbol,
    prices,
    volumes,
    currentPrice
  );
  if (volumeSetup) setups.push(volumeSetup);

  // Setup 6: Bollinger Band Breakout
  const bbSetup = detectBollingerBreakout(symbol, prices, volumes, currentPrice);
  if (bbSetup) setups.push(bbSetup);

  // Setup 7: MACD Signal Line Cross
  const macdSetup = detectMACDCross(symbol, prices, macd, currentPrice);
  if (macdSetup) setups.push(macdSetup);

  return setups.sort((a, b) => b.confidence - a.confidence);
}

// ─── Setup Detection Functions ─────────────────────────────────────────────

function detectSupportBounce(
  symbol: string,
  prices: number[],
  volumes: number[],
  lows: number[],
  rsi: number,
  currentPrice: number
): TradeSetup | null {
  const support = calculateSupport(prices, lows);
  const distance = Math.abs(currentPrice - support) / currentPrice;

  if (distance < 0.02 && distance > 0.005 && rsi > 20 && rsi < 50) {
    const riskPct = 0.015; // 1.5% risk below support
    const stopLoss = support * (1 - riskPct);
    const rewardPct = 0.045; // 4.5% reward target
    const targetPrice = currentPrice * (1 + rewardPct);

    const avgVolume = volumes.slice(-20).reduce((a, b) => a + b) / 20;
    const volumeMultiplier = volumes[volumes.length - 1] / avgVolume;

    const confidence = Math.min(
      (rsi > 30 ? 0.2 : 0) +
        (volumeMultiplier > 1.2 ? 0.3 : 0.15) +
        (distance > 0.01 ? 0.25 : 0.1) +
        0.1,
      0.85
    );

    return {
      id: `${symbol}_support_${Date.now()}`,
      symbol,
      setupType: "Support Bounce",
      entryPrice: currentPrice,
      stopLoss,
      targetPrice,
      secondaryTarget: currentPrice * 1.06,
      tertiaryTarget: currentPrice * 1.08,
      riskReward: (targetPrice - currentPrice) / (currentPrice - stopLoss),
      confidence,
      reasoning: `Price near support at $${support.toFixed(2)}, RSI showing bounce signal (${rsi.toFixed(1)}), volume at ${volumeMultiplier.toFixed(2)}x average`,
      timeframe: "4h",
      status: "ACTIVE",
      metadata: {
        rsi,
        macdSignal: "N/A",
        volumeProfile: `${volumeMultiplier.toFixed(2)}x average volume`,
        supportResistance: { support: [support], resistance: [] },
      },
    };
  }

  return null;
}

function detectResistanceBreak(
  symbol: string,
  highs: number[],
  volumes: number[],
  rsi: number,
  currentPrice: number
): TradeSetup | null {
  const resistance = calculateResistance(highs);
  const distance = Math.abs(currentPrice - resistance) / currentPrice;

  if (distance < 0.02 && distance > 0.005 && rsi > 60 && rsi < 85) {
    const riskPct = 0.015;
    const stopLoss = resistance * (1 - riskPct);
    const rewardPct = 0.05;
    const targetPrice = currentPrice * (1 + rewardPct);

    const avgVolume = volumes.slice(-20).reduce((a, b) => a + b) / 20;
    const volumeMultiplier = volumes[volumes.length - 1] / avgVolume;

    const confidence = Math.min(
      (rsi < 80 ? 0.2 : 0.1) +
        (volumeMultiplier > 1.3 ? 0.35 : 0.15) +
        (distance > 0.01 ? 0.25 : 0.05) +
        0.1,
      0.88
    );

    return {
      id: `${symbol}_resistance_${Date.now()}`,
      symbol,
      setupType: "Resistance Breakout",
      entryPrice: resistance * 1.001, // slight breakout confirmation
      stopLoss,
      targetPrice,
      secondaryTarget: currentPrice * 1.08,
      tertiaryTarget: currentPrice * 1.12,
      riskReward: (targetPrice - currentPrice) / (currentPrice - stopLoss),
      confidence,
      reasoning: `Price challenging resistance at $${resistance.toFixed(2)}, RSI strength (${rsi.toFixed(1)}), breakout volume ${volumeMultiplier.toFixed(2)}x`,
      timeframe: "4h",
      status: "ACTIVE",
      metadata: {
        rsi,
        macdSignal: "Bullish",
        volumeProfile: `${volumeMultiplier.toFixed(2)}x average volume`,
        supportResistance: {
          support: [],
          resistance: [resistance],
        },
      },
    };
  }

  return null;
}

function detectMAEntry(
  symbol: string,
  prices: number[],
  currentPrice: number,
  volumes: number[]
): TradeSetup | null {
  if (prices.length < 50) return null;

  const sma20 = calculateSMA(prices, 20);
  const sma50 = calculateSMA(prices, 50);
  const sma200 = calculateSMA(prices, 200);

  // Bull crossover: 20 crossing above 50
  if (
    sma20[sma20.length - 2] <= sma50[sma50.length - 2] &&
    sma20[sma20.length - 1] > sma50[sma50.length - 1]
  ) {
    const stopLoss = Math.min(sma50[sma50.length - 1], sma200[sma200.length - 1]);
    const riskPct = (currentPrice - stopLoss) / currentPrice;
    const targetPrice = currentPrice + (currentPrice - stopLoss) * 2.5;

    return {
      id: `${symbol}_ma_cross_${Date.now()}`,
      symbol,
      setupType: "MA Bullish Crossover",
      entryPrice: currentPrice,
      stopLoss,
      targetPrice,
      secondaryTarget: currentPrice + (currentPrice - stopLoss),
      riskReward: 2.5,
      confidence: 0.72,
      reasoning: `20-SMA crossed above 50-SMA, above 200-SMA confirms uptrend`,
      timeframe: "4h",
      status: "ACTIVE",
      metadata: {
        rsi: 0,
        macdSignal: "Bullish",
        volumeProfile: "Volume trend improving",
        supportResistance: {
          support: [sma20[sma20.length - 1]],
          resistance: [],
        },
      },
    };
  }

  return null;
}

function detectRSIDivergence(
  symbol: string,
  prices: number[],
  rsi: number,
  currentPrice: number
): TradeSetup | null {
  // Simplified: Check if RSI shows divergence pattern
  if (prices.length < 14 || (rsi >= 30 && rsi <= 70)) return null;

  // Bearish divergence at high RSI
  if (rsi > 75) {
    const previousHigh = Math.max(...prices.slice(-10));
    if (currentPrice > previousHigh) {
      const stopLoss = currentPrice + (currentPrice - previousHigh) * 0.5;
      const targetPrice = previousHigh * 0.95;

      return {
        id: `${symbol}_rsi_div_${Date.now()}`,
        symbol,
        setupType: "RSI Divergence",
        entryPrice: currentPrice,
        stopLoss,
        targetPrice,
        riskReward: (currentPrice - targetPrice) / (stopLoss - currentPrice),
        confidence: 0.68,
        reasoning: `RSI at extreme high (${rsi.toFixed(1)}) with price making new high - bearish divergence detected`,
        timeframe: "1h",
        status: "ACTIVE",
        metadata: {
          rsi,
          macdSignal: "Bearish",
          volumeProfile: "Potential reversal",
          supportResistance: {
            support: [targetPrice],
            resistance: [stopLoss],
          },
        },
      };
    }
  }

  return null;
}

function detectVolumeStackEntry(
  symbol: string,
  prices: number[],
  volumes: number[],
  currentPrice: number
): TradeSetup | null {
  if (prices.length < 20 || volumes.length < 20) return null;

  const avgVolume = volumes.slice(-20).reduce((a, b) => a + b) / 20;
  const currentVolume = volumes[volumes.length - 1];
  const volumeRatio = currentVolume / avgVolume;

  if (volumeRatio > 1.8) {
    // Accumulation zone (last 5 lowest points)
    const recentLows = Math.min(...prices.slice(-10));
    const stopLoss = recentLows * 0.98;
    const riskPct = (currentPrice - stopLoss) / currentPrice;
    const targetPrice = currentPrice + (currentPrice - stopLoss) * 3;

    return {
      id: `${symbol}_volume_${Date.now()}`,
      symbol,
      setupType: "Volume Stack Breakout",
      entryPrice: currentPrice,
      stopLoss,
      targetPrice,
      secondaryTarget: currentPrice + (currentPrice - stopLoss) * 1.5,
      tertiaryTarget: currentPrice + (currentPrice - stopLoss) * 2.5,
      riskReward: 3,
      confidence: 0.76,
      reasoning: `Exceptional volume spike (${volumeRatio.toFixed(2)}x average) indicates accumulation breakout`,
      timeframe: "1h",
      status: "ACTIVE",
      metadata: {
        rsi: 0,
        macdSignal: "Bullish",
        volumeProfile: `${volumeRatio.toFixed(2)}x normal`,
        supportResistance: {
          support: [stopLoss],
          resistance: [targetPrice],
        },
      },
    };
  }

  return null;
}

function detectBollingerBreakout(
  symbol: string,
  prices: number[],
  volumes: number[],
  currentPrice: number
): TradeSetup | null {
  if (prices.length < 20) return null;

  const { upper, middle, lower } = calculateBollingerBands(prices, 20);
  const bandwidth = (upper - lower) / middle;

  // Squeeze detected (narrow bands)
  if (bandwidth < 0.04) {
    const stopLoss = currentPrice > middle ? lower : upper;
    const targetPrice =
      currentPrice > middle
        ? upper + (upper - middle)
        : lower - (middle - lower);

    return {
      id: `${symbol}_bb_${Date.now()}`,
      symbol,
      setupType: "Bollinger Band Breakout",
      entryPrice: currentPrice,
      stopLoss,
      targetPrice,
      riskReward: 2.5,
      confidence: 0.65,
      reasoning: `Bollinger Band squeeze (${(bandwidth * 100).toFixed(1)}%) suggests volatility breakout imminent`,
      timeframe: "4h",
      status: "ACTIVE",
      metadata: {
        rsi: 0,
        macdSignal: "Neutral",
        volumeProfile: "Awaiting volume confirmation",
        supportResistance: {
          support: [lower],
          resistance: [upper],
        },
      },
    };
  }

  return null;
}

function detectMACDCross(
  symbol: string,
  prices: number[],
  macd: { value: number; signal: number; histogram: number },
  currentPrice: number
): TradeSetup | null {
  // MACD line above signal (bullish)
  if (macd.value > macd.signal && macd.histogram > 0) {
    const stopLoss = currentPrice * 0.97;
    const targetPrice = currentPrice * 1.05;

    return {
      id: `${symbol}_macd_${Date.now()}`,
      symbol,
      setupType: "MACD Bullish Cross",
      entryPrice: currentPrice,
      stopLoss,
      targetPrice,
      riskReward: 1.67,
      confidence: 0.6,
      reasoning: `MACD above signal line with positive histogram`,
      timeframe: "1h",
      status: "ACTIVE",
      metadata: {
        rsi: 0,
        macdSignal: `Value: ${macd.value.toFixed(4)}, Signal: ${macd.signal.toFixed(4)}`,
        volumeProfile: "Confirmation pending",
        supportResistance: {
          support: [stopLoss],
          resistance: [targetPrice],
        },
      },
    };
  }

  return null;
}

// ─── Calculation Helpers ──────────────────────────────────────────────────

function calculateSupport(prices: number[], lows: number[]): number {
  // Return recent support level (2nd lowest in last 50 candles)
  const recentLows = lows.slice(-50).sort((a, b) => a - b);
  return recentLows[1] || recentLows[0];
}

function calculateResistance(highs: number[]): number {
  // Return recent resistance level (2nd highest in last 50 candles)
  const recentHighs = highs.slice(-50).sort((a, b) => b - a);
  return recentHighs[1] || recentHighs[0];
}

function calculateSMA(prices: number[], period: number): number[] {
  const result: number[] = [];
  for (let i = period - 1; i < prices.length; i++) {
    const sum = prices.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
    result.push(sum / period);
  }
  return result;
}

function calculateBollingerBands(
  prices: number[],
  period: number
): { upper: number; middle: number; lower: number } {
  const sma = prices.slice(-period).reduce((a, b) => a + b) / period;
  const sq = prices.slice(-period).map((p) => Math.pow(p - sma, 2));
  const std = Math.sqrt(sq.reduce((a, b) => a + b, 0) / period);

  return {
    middle: sma,
    upper: sma + 2 * std,
    lower: sma - 2 * std,
  };
}

// ─── Filter High-Quality Setups ───────────────────────────────────────────

export function filterHighQualitySetups(
  setups: TradeSetup[],
  minConfidence = 0.65,
  minRiskReward = 1.5
): TradeSetup[] {
  return setups.filter(
    (s) => s.confidence >= minConfidence && s.riskReward >= minRiskReward
  );
}

// ─── Setup Feedback Loop ──────────────────────────────────────────────────

export function recordSetupResult(
  setup: TradeSetup,
  exitPrice: number,
  status: "WIN" | "LOSS" | "BREAKEVEN"
): void {
  const result = {
    setupId: setup.id,
    setupType: setup.setupType,
    entryPrice: setup.entryPrice,
    exitPrice,
    riskRewardAchieved: (exitPrice - setup.entryPrice) / (setup.entryPrice - setup.stopLoss),
    status,
    timestamp: Date.now(),
  };

  console.log("[Setup Result]", result);
  // Store in database for ML model training
}
