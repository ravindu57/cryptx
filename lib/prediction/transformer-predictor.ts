// Transformer-based Prediction Model
// Lightweight ML for crypto price prediction and trend forecasting

export interface PredictionInput {
  symbol: string;
  prices: number[];
  volumes: number[];
  rsi: number;
  macd: { value: number; signal: number; histogram: number };
  sentiment: number;
  timeframe: "1h" | "4h" | "1d";
}

export interface PredictionOutput {
  symbol: string;
  predictedPrice: number;
  confidence: number;
  upperBound: number;
  lowerBound: number;
  direction: "UP" | "DOWN" | "SIDEWAYS";
  probability: {
    up: number;
    down: number;
    sideways: number;
  };
  signals: string[];
  timeframe: string;
  horizonMinutes: number;
}

// ─── Lightweight Transformer Encoder ────────────────────────────────────

class TransformerPredictor {
  private priceScaler = { min: 0, max: 1, realMin: 0, realMax: 1 };
  private volumeScaler = { min: 0, max: 1, realMin: 0, realMax: 1 };
  private hiddenSize = 64;
  private numHeads = 4;

  // Normalize data for NN input
  normalize(prices: number[], volumes: number[]): {
    prices: number[];
    volumes: number[];
  } {
    const priceMin = Math.min(...prices);
    const priceMax = Math.max(...prices);
    const volMin = Math.min(...volumes);
    const volMax = Math.max(...volumes);

    this.priceScaler = { min: priceMin, max: priceMax, realMin: priceMin, realMax: priceMax };
    this.volumeScaler = { min: volMin, max: volMax, realMin: volMin, realMax: volMax };

    return {
      prices: prices.map((p) => (p - priceMin) / (priceMax - priceMin || 1)),
      volumes: volumes.map((v) => (v - volMin) / (volMax - volMin || 1)),
    };
  }

  // Denormalize predictions back to price range
  denormalize(normalized: number): number {
    const { min, max } = this.priceScaler;
    return normalized * (max - min) + min;
  }

  // Attention mechanism simplified
  attention(query: number[], key: number[], value: number[]): number {
    // Scaled dot-product attention
    const scale = Math.sqrt(query.length);
    let score = 0;

    for (let i = 0; i < query.length; i++) {
      score += query[i] * key[i];
    }

    score /= scale;
    const weight = Math.exp(score);
    let output = 0;

    for (let i = 0; i < value.length; i++) {
      output += weight * value[i];
    }

    return output;
  }

  // Predict next price using transformer logic
  predictPrice(
    normalizedPrices: number[],
    normalizedVolumes: number[],
    indicators: { rsi: number; macd: any; sentiment: number }
  ): {
    predicted: number;
    upper: number;
    lower: number;
    confidence: number;
  } {
    // Use last 20 data points for sequence length
    const seqLen = Math.min(20, normalizedPrices.length);
    const priceSeq = normalizedPrices.slice(-seqLen);
    const volSeq = normalizedVolumes.slice(-seqLen);

    // Encode sequence with attention weights
    let attentionOutput = 0;
    let volumeWeight = 0;

    for (let i = 0; i < seqLen; i++) {
      // Attention based on recency (exponential weighting)
      const weight = Math.exp((i - seqLen) / seqLen);
      attentionOutput += weight * priceSeq[i];
      volumeWeight += weight * volSeq[i];
    }

    attentionOutput /= seqLen;

    // Factor in indicators (simplified neural network)
    const rsiNorm = indicators.rsi / 100;
    const macdSignal = Math.tanh(indicators.macd.histogram);
    const sentimentNorm = (indicators.sentiment + 100) / 200;

    // Simple feedforward: weighted sum of features
    const indicatorInfluence =
      0.3 * rsiNorm + 0.3 * macdSignal + 0.2 * sentimentNorm + 0.2 * volumeWeight;

    // Predict price movement
    const momentum = this.calculateMomentum(priceSeq);
    const volatility = this.calculateVolatility(priceSeq);

    // Combine signals
    const predicted =
      0.6 * attentionOutput +
      0.2 * (attentionOutput + momentum * 0.05) +
      0.2 * indicatorInfluence;

    // Confidence based on indicator alignment
    let confidence = 0.5;
    if (
      (rsiNorm > 0.5 && momentum > 0) ||
      (rsiNorm < 0.5 && momentum < 0)
    ) {
      confidence += 0.2;
    }
    if (Math.abs(macdSignal) > 0.5) {
      confidence += 0.15;
    }
    if (Math.abs(indicators.sentiment) > 30) {
      confidence += 0.1;
    }

    // Bounds based on volatility
    const range = volatility * 0.5;
    return {
      predicted: Math.max(0, Math.min(1, predicted)),
      upper: Math.max(0, Math.min(1, predicted + range)),
      lower: Math.max(0, Math.min(1, Math.max(0, predicted - range))),
      confidence: Math.min(0.95, confidence),
    };
  }

  // Calculate price momentum
  private calculateMomentum(priceSeq: number[]): number {
    if (priceSeq.length < 2) return 0;

    const shortTerm = priceSeq[priceSeq.length - 1] - priceSeq[Math.max(0, priceSeq.length - 5)];
    const longTerm = priceSeq[priceSeq.length - 1] - priceSeq[0];

    return (shortTerm * 0.7 + longTerm * 0.3) / 2;
  }

  // Calculate volatility
  private calculateVolatility(priceSeq: number[]): number {
    if (priceSeq.length < 2) return 0.02;

    const mean = priceSeq.reduce((a, b) => a + b) / priceSeq.length;
    const variance =
      priceSeq.reduce((sum, p) => sum + Math.pow(p - mean, 2), 0) / priceSeq.length;

    return Math.sqrt(variance) + 0.01; // Add small constant to avoid zero
  }
}

// ─── Prediction Pipeline ──────────────────────────────────────────────────

const predictor = new TransformerPredictor();

export function predictCryptoPrice(input: PredictionInput): PredictionOutput {
  // Normalize input
  const normalized = predictor.normalize(input.prices, input.volumes);

  // Make prediction
  const prediction = predictor.predictPrice(normalized.prices, normalized.volumes, {
    rsi: input.rsi,
    macd: input.macd,
    sentiment: input.sentiment,
  });

  // Denormalize
  const predictedPrice = predictor.denormalize(prediction.predicted);
  const upperBound = predictor.denormalize(prediction.upper);
  const lowerBound = predictor.denormalize(prediction.lower);

  // Determine direction
  const currentPrice = input.prices[input.prices.length - 1];
  let direction: "UP" | "DOWN" | "SIDEWAYS" = "SIDEWAYS";

  if (predictedPrice > currentPrice * 1.01) {
    direction = "UP";
  } else if (predictedPrice < currentPrice * 0.99) {
    direction = "DOWN";
  }

  // Calculate probabilities
  const probability = calculateProbabilities(prediction, input);

  // Generate signals
  const signals = generateSignals(input, prediction, direction);

  // Calculate horizon
  const horizonMap = {
    "1h": 60,
    "4h": 240,
    "1d": 1440,
  };

  return {
    symbol: input.symbol,
    predictedPrice,
    confidence: prediction.confidence,
    upperBound,
    lowerBound,
    direction,
    probability,
    signals,
    timeframe: input.timeframe,
    horizonMinutes: horizonMap[input.timeframe] || 60,
  };
}

// ─── Helper: Calculate Movement Probabilities ──────────────────────────

function calculateProbabilities(
  prediction: any,
  input: PredictionInput
): { up: number; down: number; sideways: number } {
  const currentPrice = input.prices[input.prices.length - 1];
  const expectedMove = Math.abs(prediction.predicted - 0.5) * 0.2;

  // Base probabilities from prediction confidence
  let baseUp = 0.35;
  let baseDown = 0.35;
  let baseSideways = 0.3;

  // Bias based on indicators
  if (input.rsi > 55) {
    baseUp += 0.15;
    baseDown -= 0.1;
    baseSideways -= 0.05;
  } else if (input.rsi < 45) {
    baseDown += 0.15;
    baseUp -= 0.1;
    baseSideways -= 0.05;
  }

  // MACD influence
  if (input.macd.histogram > 0) {
    baseUp += 0.1;
    baseDown -= 0.1;
  } else if (input.macd.histogram < 0) {
    baseDown += 0.1;
    baseUp -= 0.1;
  }

  // Sentiment influence
  if (input.sentiment > 30) {
    baseUp += 0.1;
    baseDown -= 0.1;
  } else if (input.sentiment < -30) {
    baseDown += 0.1;
    baseUp -= 0.1;
  }

  // Normalize to sum to 1
  const total = baseUp + baseDown + baseSideways;

  return {
    up: Math.min(0.95, baseUp / total),
    down: Math.min(0.95, baseDown / total),
    sideways: Math.min(0.95, baseSideways / total),
  };
}

// ─── Helper: Generate Trading Signals ──────────────────────────────────

function generateSignals(
  input: PredictionInput,
  prediction: any,
  direction: string
): string[] {
  const signals: string[] = [];

  // RSI-based signals
  if (input.rsi > 70) {
    signals.push("RSI_OVERBOUGHT");
  } else if (input.rsi < 30) {
    signals.push("RSI_OVERSOLD");
  }

  // MACD-based signals
  if (input.macd.value > input.macd.signal && input.macd.histogram > 0) {
    signals.push("MACD_BULLISH");
  } else if (input.macd.value < input.macd.signal && input.macd.histogram < 0) {
    signals.push("MACD_BEARISH");
  }

  // Sentiment signals
  if (input.sentiment > 60) {
    signals.push("STRONG_BULLISH_SENTIMENT");
  } else if (input.sentiment < -60) {
    signals.push("STRONG_BEARISH_SENTIMENT");
  }

  // Prediction direction signals
  if (direction === "UP" && prediction.confidence > 0.75) {
    signals.push("HIGH_CONFIDENCE_UP");
  } else if (direction === "DOWN" && prediction.confidence > 0.75) {
    signals.push("HIGH_CONFIDENCE_DOWN");
  }

  // Volume signals
  const avgVolume = input.volumes.slice(-5).reduce((a, b) => a + b) / 5;
  if (input.volumes[input.volumes.length - 1] > avgVolume * 1.5) {
    signals.push("VOLUME_SURGE");
  }

  return signals.slice(0, 5); // Max 5 signals
}

// ─── Model Performance Metrics ─────────────────────────────────────────

export function evaluatePredictionAccuracy(
  predictions: PredictionOutput[],
  actualPrices: number[]
): {
  accuracy: number;
  precisionUp: number;
  precisionDown: number;
  mape: number; // Mean Absolute Percentage Error
} {
  let correctDirection = 0;
  let upPredictions = 0;
  let correctUp = 0;
  let downPredictions = 0;
  let correctDown = 0;
  let totalError = 0;

  for (let i = 0; i < Math.min(predictions.length, actualPrices.length - 1); i++) {
    const pred = predictions[i];
    const actual = actualPrices[i + 1];
    const previous = actualPrices[i];

    // Direction accuracy
    const actualDirection = actual > previous ? "UP" : "DOWN";
    if ((pred.direction === "UP" && actualDirection === "UP") ||
        (pred.direction === "DOWN" && actualDirection === "DOWN")) {
      correctDirection++;
    }

    // Precision metrics
    if (pred.direction === "UP") {
      upPredictions++;
      if (actualDirection === "UP") correctUp++;
    } else if (pred.direction === "DOWN") {
      downPredictions++;
      if (actualDirection === "DOWN") correctDown++;
    }

    // MAPE calculation
    const error = Math.abs((actual - pred.predictedPrice) / actual);
    totalError += error;
  }

  return {
    accuracy: predictions.length > 0 ? correctDirection / predictions.length : 0,
    precisionUp: upPredictions > 0 ? correctUp / upPredictions : 0,
    precisionDown: downPredictions > 0 ? correctDown / downPredictions : 0,
    mape: predictions.length > 0 ? (totalError / predictions.length) * 100 : 0,
  };
}
