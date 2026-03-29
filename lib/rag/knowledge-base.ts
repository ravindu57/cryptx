// RAG System for CryptoVision AI
// Retrieves relevant historical patterns and context for better predictions

import NodeCache from "node-cache";

export interface KnowledgeEntry {
  id: string;
  symbol: string;
  pattern: string; // e.g., "symmetrical triangle breakout", "double bottom"
  description: string;
  context: string;
  priceTarget: number;
  successRate: number;
  metadata: Record<string, any>;
  timestamp: number;
}

export interface RetrievedContext {
  relevantPatterns: KnowledgeEntry[];
  similarScenarios: Array<{
    similarity: number;
    entry: KnowledgeEntry;
  }>;
  historicalAccuracy: number;
  recommendedTimeframe: string;
}

// In-memory knowledge base with LRU cache
const knowledgeCache = new NodeCache({ stdTTL: 86400 }); // 24-hour TTL

// Initialize with common crypto trading patterns
const COMMON_PATTERNS: KnowledgeEntry[] = [
  {
    id: "pattern_1",
    symbol: "general",
    pattern: "Symmetrical Triangle Breakout",
    description:
      "Price consolidates with converging support and resistance, breaks with volume",
    context:
      "Typically occurs after a strong trend, precedes 60-70% of trend continuation",
    priceTarget: 0.05, // 5% upside typical
    successRate: 0.68,
    metadata: {
      volume_requirement: "120% average",
      rsi_entry: "Above 50 for bullish",
      timeframe: "1h-4h",
    },
    timestamp: Date.now(),
  },
  {
    id: "pattern_2",
    symbol: "general",
    pattern: "Double Bottom",
    description: "Price touches same low twice, fails to break below, reverses up",
    context: "Bullish reversal pattern, often marks market turning points",
    priceTarget: 0.08,
    successRate: 0.72,
    metadata: {
      volume_requirement: "Higher on breakout",
      neckline: "Resistance from previous high",
      target: "2x the height of the formation",
      timeframe: "4h-daily",
    },
    timestamp: Date.now(),
  },
  {
    id: "pattern_3",
    symbol: "general",
    pattern: "Bollinger Band Squeeze",
    description: "BB bands narrow significantly, breakout typically follows",
    context: "Low volatility precedes high volatility, directional move imminent",
    priceTarget: 0.06,
    successRate: 0.65,
    metadata: {
      bb_width: "< 0.05",
      avg_atr_multiple: "3-5x normal",
      rsi: "Ready to diverge",
    },
    timestamp: Date.now(),
  },
  {
    id: "pattern_4",
    symbol: "general",
    pattern: "RSI Divergence Reversal",
    description:
      "Price makes new high/low but RSI doesn't confirm, reversal likely",
    context: "Extremely reliable on higher timeframes (4h+)",
    priceTarget: 0.04,
    successRate: 0.71,
    metadata: {
      reliability: "Very High on 4h+",
      false_positive_rate: "15% on 1h",
      trend_reversal_probability: "85%",
    },
    timestamp: Date.now(),
  },
  {
    id: "pattern_5",
    symbol: "general",
    pattern: "Volume Stack Entry",
    description: "Accumulation at support with explosive volume breakout",
    context: "Indicates strong buying pressure, precedes 75-80% of major moves",
    priceTarget: 0.09,
    successRate: 0.76,
    metadata: {
      volume_threshold: "200% of 20-day average",
      entry_zone: "Break of accumulation high + close",
      stop_placement: "Below accumulation low",
    },
    timestamp: Date.now(),
  },
];

// ─── Initialization ────────────────────────────────────────────────────────

export function initializeRAG(): void {
  COMMON_PATTERNS.forEach((pattern) => {
    knowledgeCache.set(pattern.id, pattern);
  });
  console.log("[RAG] Initialized with", COMMON_PATTERNS.length, "patterns");
}

// ─── Add Knowledge ────────────────────────────────────────────────────────

export function addKnowledge(entry: KnowledgeEntry): void {
  knowledgeCache.set(entry.id, entry);
}

export function addMultipleKnowledge(entries: KnowledgeEntry[]): void {
  entries.forEach((entry) => knowledgeCache.set(entry.id, entry));
}

// ─── Similarity Calculation ────────────────────────────────────────────────

function calculateSimilarity(
  currentContext: {
    rsi: number;
    volatility: number;
    trend: string;
    pattern: string;
  },
  storedPattern: KnowledgeEntry
): number {
  let similarity = 0;

  // Pattern name similarity (simple string matching)
  if (
    currentContext.pattern.toLowerCase() ===
    storedPattern.pattern.toLowerCase()
  ) {
    similarity += 0.4;
  }

  // RSI context similarity
  if (
    storedPattern.metadata.rsi_entry &&
    ((storedPattern.metadata.rsi_entry.includes("Above 50") && currentContext.rsi > 50) ||
      (storedPattern.metadata.rsi_entry.includes("Below 50") && currentContext.rsi < 50))
  ) {
    similarity += 0.3;
  }

  // Volatility alignment
  if (storedPattern.metadata.volume_requirement) {
    similarity += 0.2; // Assume volume is available (simplified)
  }

  // Trend alignment
  if (storedPattern.metadata.timeframe) {
    similarity += 0.1;
  }

  return Math.min(similarity, 1);
}

// ─── Retrieve Relevant Context ────────────────────────────────────────────

export function retrieveContext(currentMarket: {
  symbol: string;
  rsi: number;
  volatility: number;
  trend: "BULLISH" | "BEARISH" | "NEUTRAL";
  pattern: string;
}): RetrievedContext {
  const allPatterns: KnowledgeEntry[] = knowledgeCache.keys().map((key) => knowledgeCache.get(key)!);

  // Find similar patterns
  const similarities = allPatterns.map((pattern) => ({
    similarity: calculateSimilarity(
      {
        rsi: currentMarket.rsi,
        volatility: currentMarket.volatility,
        trend: currentMarket.trend,
        pattern: currentMarket.pattern,
      },
      pattern
    ),
    entry: pattern,
  }));

  // Sort by similarity and get top 5
  const topPatterns = similarities
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 5);

  // Filter for high relevance (> 0.5 similarity)
  const relevantPatterns = topPatterns
    .filter((p) => p.similarity > 0.4)
    .map((p) => p.entry);

  // Calculate historical accuracy from similar scenarios
  const historicalAccuracy =
    relevantPatterns.length > 0
      ? relevantPatterns.reduce((sum, p) => sum + p.successRate, 0) /
        relevantPatterns.length
      : 0.5;

  // Recommend timeframe based on patterns
  const frequentTimeframes = relevantPatterns
    .flatMap((p) => p.metadata.timeframe?.split("-") || [])
    .filter(Boolean);
  const recommendedTimeframe = frequentTimeframes[0] || "4h";

  return {
    relevantPatterns,
    similarScenarios: topPatterns,
    historicalAccuracy,
    recommendedTimeframe,
  };
}

// ─── Generate RAG Prompt for LLM ──────────────────────────────────────────

export function generateRAGPrompt(
  currentMarket: {
    symbol: string;
    rsi: number;
    volatility: number;
    trend: "BULLISH" | "BEARISH" | "NEUTRAL";
    pattern: string;
  },
  llmQuestion: string
): string {
  const context = retrieveContext(currentMarket);

  let prompt = `You are analyzing ${currentMarket.symbol} with the following context:\n\n`;

  if (context.relevantPatterns.length > 0) {
    prompt += `HISTORICAL PATTERNS:\n`;
    context.relevantPatterns.forEach((pattern) => {
      prompt += `\n- ${pattern.pattern}: ${pattern.description}`;
      prompt += `\n  Success Rate: ${(pattern.successRate * 100).toFixed(1)}%`;
      prompt += `\n  Key Metrics: ${JSON.stringify(pattern.metadata)}\n`;
    });

    prompt += `\nHistorical Accuracy of Similar Scenarios: ${(context.historicalAccuracy * 100).toFixed(1)}%`;
    prompt += `\nRecommended Timeframe: ${context.recommendedTimeframe}`;
  }

  prompt += `\n\nCURRENT MARKET:\n`;
  prompt += `- RSI: ${currentMarket.rsi.toFixed(2)}\n`;
  prompt += `- Volatility: ${currentMarket.volatility.toFixed(2)}%\n`;
  prompt += `- Trend: ${currentMarket.trend}\n`;
  prompt += `- Detected Pattern: ${currentMarket.pattern}\n`;

  prompt += `\nQUESTION: ${llmQuestion}\n\n`;
  prompt += `Use the historical context above to inform your analysis and provide specific, actionable recommendations.`;

  return prompt;
}

// ─── Learn from Results ────────────────────────────────────────────────────

export function recordTradeResult(
  symbol: string,
  pattern: string,
  success: boolean,
  profitPercentage: number,
  metadata: Record<string, any>
): void {
  const entryId = `${symbol}_${pattern}_${Date.now()}`;
  const entry: KnowledgeEntry = {
    id: entryId,
    symbol,
    pattern,
    description: `Recorded trade: ${success ? "Profitable" : "Loss"} ${profitPercentage > 0 ? "+" : ""}${profitPercentage.toFixed(2)}%`,
    context: `Live trading result - ${metadata.timeframe || "unknown"} timeframe`,
    priceTarget: profitPercentage,
    successRate: success ? 1 : 0,
    metadata,
    timestamp: Date.now(),
  };

  addKnowledge(entry);
}

// ─── Export Knowledge for Analysis ─────────────────────────────────────────

export function exportKnowledgeBase(): KnowledgeEntry[] {
  return knowledgeCache.keys().map((key) => knowledgeCache.get(key)!) || [];
}

// ─── Pattern Matching with Market Data ────────────────────────────────────

export function findPatternsInData(
  prices: number[],
  volumes: number[]
): { patterns: string[]; confidence: number }[] {
  const findings: { patterns: string[]; confidence: number }[] = [];

  // Symmetrical Triangle Detection
  if (isSymmetricalTriangle(prices)) {
    findings.push({
      patterns: ["Symmetrical Triangle"],
      confidence: 0.65,
    });
  }

  // Double Bottom Detection
  if (isDoubleBottom(prices)) {
    findings.push({
      patterns: ["Double Bottom"],
      confidence: 0.72,
    });
  }

  // Volume Stack Detection
  if (isVolumeStack(volumes)) {
    findings.push({
      patterns: ["Volume Stack"],
      confidence: 0.68,
    });
  }

  // RSI signals
  if (hasRSIDivergence(prices)) {
    findings.push({
      patterns: ["RSI Divergence"],
      confidence: 0.71,
    });
  }

  return findings;
}

// ─── Pattern Detection Functions ──────────────────────────────────────────

function isSymmetricalTriangle(prices: number[]): boolean {
  if (prices.length < 10) return false;

  // Simple check: high points decreasing while low points increasing
  const highs = [];
  const lows = [];

  for (let i = 1; i < prices.length - 1; i++) {
    if (prices[i] > prices[i - 1] && prices[i] > prices[i + 1]) highs.push(i);
    if (prices[i] < prices[i - 1] && prices[i] < prices[i + 1]) lows.push(i);
  }

  if (highs.length < 2 || lows.length < 2) return false;

  // Check convergence
  const highSpan =
    prices[highs[highs.length - 1]] - prices[highs[highs.length - 2]];
  const lowSpan =
    prices[lows[lows.length - 1]] - prices[lows[lows.length - 2]];

  return Math.abs(highSpan) < Math.abs(prices[prices.length - 1] * 0.02);
}

function isDoubleBottom(prices: number[]): boolean {
  if (prices.length < 5) return false;

  const minimumIndices = [];
  for (let i = 1; i < prices.length - 1; i++) {
    if (prices[i] < prices[i - 1] && prices[i] < prices[i + 1]) {
      minimumIndices.push(i);
    }
  }

  if (minimumIndices.length < 2) return false;

  const bottom1 = prices[minimumIndices[minimumIndices.length - 2]];
  const bottom2 = prices[minimumIndices[minimumIndices.length - 1]];

  // Check if bottoms are similar (within 2%)
  return Math.abs(bottom1 - bottom2) / bottom1 < 0.02;
}

function isVolumeStack(volumes: number[]): boolean {
  if (volumes.length < 5) return false;

  const avgVolume = volumes.slice(-5).reduce((a, b) => a + b) / 5;
  return volumes[volumes.length - 1] > avgVolume * 1.5;
}

function hasRSIDivergence(prices: number[]): boolean {
  if (prices.length < 14) return false;

  // Simplified RSI divergence check
  const rises = prices.filter((p, i) => i > 0 && p > prices[i - 1]).length;
  const falls = prices.filter((p, i) => i > 0 && p < prices[i - 1]).length;

  return Math.abs(rises - falls) > prices.length * 0.3;
}
