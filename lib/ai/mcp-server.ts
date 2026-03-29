// MCP Server for CryptoVision AI Signals
// Provides trading signals, analysis, and recommendations via Model Context Protocol

import { analyzeEntryPoints, analyzeMarket, analyzeSentiment } from "../ai/claude-service";
import { scanForEntryPoints } from "../prediction/entry-point-detector";
import { generateRAGPrompt, retrieveContext } from "../rag/knowledge-base";

export interface MCPRequest {
  method: string;
  params: Record<string, any>;
}

export interface MCPResponse {
  result: any;
  error?: string;
}

// ─── MCP Resource Types ───────────────────────────────────────────────────

export const MCP_RESOURCES = {
  "signals/entry-points": {
    description: "Get entry point recommendations for a symbol",
    params: {
      symbol: "string",
      timeframe: "1h|4h|1d",
      confidence_threshold: "number 0-1",
    },
  },
  "signals/market-analysis": {
    description: "Get comprehensive market analysis",
    params: {
      symbol: "string",
      include_sentiment: "boolean",
    },
  },
  "signals/rag-context": {
    description: "Retrieve RAG-enhanced context for analysis",
    params: {
      symbol: "string",
      pattern: "string",
      rsi: "number",
      volatility: "number",
      trend: "BULLISH|BEARISH|NEUTRAL",
    },
  },
  "analysis/risk-assessment": {
    description: "Assess risk for a trade setup",
    params: {
      symbol: "string",
      entry_price: "number",
      stop_loss: "number",
      target_price: "number",
    },
  },
  "analysis/sentiment": {
    description: "Analyze market sentiment",
    params: {
      symbol: "string",
      headlines: "string[]",
      mentions: "number",
      sentiment_score: "number",
    },
  },
};

// ─── MCP Handler ──────────────────────────────────────────────────────────

export async function handleMCPRequest(
  request: MCPRequest
): Promise<MCPResponse> {
  try {
    const { method, params } = request;

    // Entry Points Signal
    if (method === "signals/entry-points") {
      return {
        result: await getEntryPointSignals(params),
      };
    }

    // Market Analysis Signal
    if (method === "signals/market-analysis") {
      return {
        result: await getMarketAnalysisSignal(params),
      };
    }

    // RAG Context
    if (method === "signals/rag-context") {
      return {
        result: getRagContextSignal(params),
      };
    }

    // Risk Assessment
    if (method === "analysis/risk-assessment") {
      return {
        result: await getRiskAssessmentAnalysis(params),
      };
    }

    // Sentiment Analysis
    if (method === "analysis/sentiment") {
      return {
        result: await getSentimentAnalysis(params),
      };
    }

    return {
      error: `Unknown method: ${method}`,
      result: null,
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : String(err),
      result: null,
    };
  }
}

// ─── Signal Factory Functions ─────────────────────────────────────────────

async function getEntryPointSignals(params: any): Promise<any> {
  const {
    symbol,
    prices = [],
    volumes = [],
    highs = [],
    lows = [],
    rsi = 50,
    macd = { value: 0, signal: 0, histogram: 0 },
    confidence_threshold = 0.65,
  } = params;

  const setups = scanForEntryPoints(symbol, prices, volumes, highs, lows, rsi, macd);

  return {
    symbol,
    timestamp: Date.now(),
    setups: setups
      .filter((s) => s.confidence >= confidence_threshold)
      .map((s) => ({
        type: s.setupType,
        entry: s.entryPrice,
        stopLoss: s.stopLoss,
        target: s.targetPrice,
        riskReward: s.riskReward,
        confidence: s.confidence,
        reasoning: s.reasoning,
      })),
    summary: {
      total_setups: setups.length,
      high_confidence: setups.filter((s) => s.confidence > 0.75).length,
      avg_confidence: setups.reduce((sum, s) => sum + s.confidence, 0) / Math.max(setups.length, 1),
    },
  };
}

async function getMarketAnalysisSignal(params: any): Promise<any> {
  const {
    symbol,
    currentPrice,
    priceChange24h,
    volume24h,
    rsi,
    trend,
    sentiment,
  } = params;

  // Build market context
  const context = {
    symbol,
    currentPrice,
    priceChange24h,
    volume24h,
    marketCap: params.marketCap || volume24h * 10,
    ath: params.ath || currentPrice * 1.2,
    atl: params.atl || currentPrice * 0.8,
    rsi,
    macd: params.macd || { value: 0, signal: 0, histogram: 0 },
    bollingerBands: params.bollingerBands || {
      upper: currentPrice * 1.05,
      middle: currentPrice,
      lower: currentPrice * 0.95,
    },
    support: params.support || [currentPrice * 0.95],
    resistance: params.resistance || [currentPrice * 1.05],
    trend: trend || "NEUTRAL",
    sentiment: sentiment || 0,
    historicalData: {
      prices: params.prices || [],
      volumes: params.volumes || [],
      dates: params.dates || [],
    },
  };

  const analysis = await analyzeMarket(context);

  return {
    symbol,
    analysis: analysis.analysis,
    keyPoints: analysis.keyPoints,
    signals: analysis.signals,
    recommendations: analysis.recommendations,
    confidence: analysis.confidence,
  };
}

function getRagContextSignal(params: any): any {
  const { symbol, pattern, rsi, volatility, trend } = params;

  const marketContext = {
    symbol,
    rsi: rsi || 50,
    volatility: volatility || 2,
    trend: trend || "NEUTRAL",
    pattern: pattern || "unknown",
  };

  const context = retrieveContext(marketContext);

  return {
    symbol,
    relevantPatterns: context.relevantPatterns.slice(0, 3),
    historicalAccuracy: context.historicalAccuracy,
    recommendedTimeframe: context.recommendedTimeframe,
    similarScenarios: context.similarScenarios
      .slice(0, 3)
      .map((s) => ({
        similarity: s.similarity,
        pattern: s.entry.pattern,
        successRate: s.entry.successRate,
      })),
  };
}

async function getRiskAssessmentAnalysis(params: any): Promise<any> {
  const { symbol, entry_price, stop_loss, target_price } = params;

  const riskPct = ((entry_price - stop_loss) / entry_price) * 100;
  const rewardPct = ((target_price - entry_price) / entry_price) * 100;
  const riskReward = rewardPct / riskPct;

  return {
    symbol,
    riskPercentage: riskPct,
    rewardPercentage: rewardPct,
    riskRewardRatio: riskReward,
    quality:
      riskReward > 2.5
        ? "EXCELLENT"
        : riskReward > 1.5
          ? "GOOD"
          : riskReward > 1
            ? "ACCEPTABLE"
            : "POOR",
    positionSizing: {
      recommended_risk_per_trade: "2% of account",
      max_position_size: "based on 2% risk",
      suggested_quantity: "calculate_from_account_size",
    },
    breakeven_distance: entry_price + (entry_price - stop_loss) * 0.5,
    first_profit_target: entry_price + (entry_price - stop_loss) * 1,
    second_profit_target: entry_price + (entry_price - stop_loss) * 2,
  };
}

async function getSentimentAnalysis(params: any): Promise<any> {
  const { symbol, headlines = [], mentions = 0, sentiment_score = 0 } = params;

  const analysis = await analyzeSentiment(symbol, headlines, {
    mentions,
    sentiment: sentiment_score,
  });

  return {
    symbol,
    analysis: analysis.analysis,
    sentimentStrength: Math.abs(sentiment_score) > 50 ? "Strong" : "Moderate",
    direction: sentiment_score > 0 ? "Bullish" : "Bearish",
    signals: analysis.signals,
    recommendations: analysis.recommendations,
  };
}

// ─── MCP Tool Discovery ────────────────────────────────────────────────────

export function discoverMCPTools(): Array<{
  name: string;
  description: string;
  params: Record<string, string>;
}> {
  return Object.entries(MCP_RESOURCES).map(([name, resource]) => ({
    name,
    description: resource.description,
    params: resource.params,
  }));
}

// ─── Batch Processing ────────────────────────────────────────────────────

export async function processMCPBatch(
  requests: MCPRequest[]
): Promise<MCPResponse[]> {
  return Promise.all(requests.map((req) => handleMCPRequest(req)));
}

// ─── Streaming Responses (for real-time updates) ──────────────────────────

export async function* streamMCPSignals(params: {
  symbols: string[];
  indicators: Record<string, any>;
  interval: number; // ms between updates
}): AsyncGenerator<MCPResponse> {
  const startTime = Date.now();

  while (true) {
    for (const symbol of params.symbols) {
      const signal = await getEntryPointSignals({
        symbol,
        ...params.indicators,
      });

      yield {
        result: signal,
      };
    }

    // Wait for next interval
    await new Promise((resolve) => setTimeout(resolve, params.interval));

    // Optional: Stop after 1 hour
    if (Date.now() - startTime > 3600000) break;
  }
}
