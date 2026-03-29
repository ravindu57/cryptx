// Claude LLM Service for CryptoVision AI
// Provides market analysis, entry point recommendations, and prediction explanations

import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export type AnalysisType =
  | "market_analysis"
  | "entry_point"
  | "risk_assessment"
  | "sentiment_analysis";

export interface ClaudeAnalysisResult {
  analysis: string;
  keyPoints: string[];
  confidence: number;
  signals: string[];
  recommendations: string[];
}

// ─── Market Context Builder ────────────────────────────────────────────────

export interface MarketContext {
  symbol: string;
  currentPrice: number;
  priceChange24h: number;
  volume24h: number;
  marketCap: string;
  ath: number;
  atl: number;
  rsi: number;
  macd: { value: number; signal: number; histogram: number };
  bollingerBands: { upper: number; middle: number; lower: number };
  support: number[];
  resistance: number[];
  trend: "BULLISH" | "BEARISH" | "NEUTRAL";
  sentiment: number; // -100 to +100
  historicalData: {
    prices: number[];
    volumes: number[];
    dates: string[];
  };
}

// ─── Entry Point Analysis ──────────────────────────────────────────────────

export async function analyzeEntryPoints(
  context: MarketContext
): Promise<ClaudeAnalysisResult> {
  const prompt = buildEntryPointPrompt(context);

  const message = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
    system: `You are an expert cryptocurrency trader and technical analyst. Provide concrete, actionable entry points with risk-reward ratios. Always consider:
1. Current technical levels (support/resistance)
2. Risk management (stop-loss placement)
3. Market regime and volatility
4. Risk-reward ratio (minimum 1:2)
5. Timeframe appropriateness

Format your response with:
- Brief market assessment
- Primary entry point with reasoning
- Secondary entry point
- Stop-loss level with rationale
- Target levels (3 levels minimum)
- Risk percentage
- Expected risk-reward ratio`,
  });

  return parseClaudeResponse(message);
}

// ─── Market Deep Dive Analysis ────────────────────────────────────────────

export async function analyzeMarket(
  context: MarketContext
): Promise<ClaudeAnalysisResult> {
  const prompt = buildMarketAnalysisPrompt(context);

  const message = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1500,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
    system: `You are a professional crypto market analyst. Provide comprehensive market analysis considering:
1. Technical indicators alignment
2. Market structure and trend
3. Volume profile and order flow
4. Macro sentiment indicators
5. Potential catalysts and risks

Be specific with price levels and timeframes.`,
  });

  return parseClaudeResponse(message);
}

// ─── Risk Assessment ──────────────────────────────────────────────────────

export async function assessRisk(
  context: MarketContext,
  proposedPosition: {
    entryPrice: number;
    stopLoss: number;
    targetPrice: number;
    positionSize: number;
  }
): Promise<ClaudeAnalysisResult> {
  const riskPercentage =
    ((proposedPosition.entryPrice - proposedPosition.stopLoss) /
      proposedPosition.entryPrice) *
    100;
  const rewardPercentage =
    ((proposedPosition.targetPrice - proposedPosition.entryPrice) /
      proposedPosition.entryPrice) *
    100;

  const prompt = `Analyze the risk for this trade setup on ${context.symbol}:
- Current Price: $${context.currentPrice.toFixed(2)}
- Entry Price: $${proposedPosition.entryPrice.toFixed(2)}
- Stop Loss: $${proposedPosition.stopLoss.toFixed(2)} (${riskPercentage.toFixed(2)}% risk)
- Target Price: $${proposedPosition.targetPrice.toFixed(2)} (${rewardPercentage.toFixed(2)}% reward)
- Risk-Reward Ratio: 1:${(rewardPercentage / riskPercentage).toFixed(2)}

Market Context:
- Trend: ${context.trend}
- Sentiment: ${context.sentiment}
- RSI: ${context.rsi.toFixed(2)}
- Volatility: ${calculateVolatility(context.historicalData.prices)}

Provide:
1. Risk assessment (Low/Medium/High)
2. Position sizing recommendation
3. Key breakeven and profit levels
4. Potential stop-hunt scenarios
5. Overall trade quality score (1-10)`;

  const message = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 800,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  return parseClaudeResponse(message);
}

// ─── Real-time Sentiment Boost ────────────────────────────────────────────

export async function analyzeSentiment(
  symbol: string,
  newsHeadlines: string[],
  socialMetrics: { mentions: number; sentiment: number }
): Promise<ClaudeAnalysisResult> {
  const prompt = `Analyze market sentiment for ${symbol}:

Recent Headlines:
${newsHeadlines.map((h) => `- ${h}`).join("\n")}

Social Metrics:
- Recent mentions: ${socialMetrics.mentions}
- Sentiment score: ${socialMetrics.sentiment}

Provide:
1. Sentiment summary
2. Amplitude of sentiment (weak/moderate/strong)
3. Potential price impact estimate
4. Catalyst strength assessment
5. Sustainability of sentiment`;

  const message = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 600,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  return parseClaudeResponse(message);
}

// ─── Multi-Turn Conversation for Deep Analysis ────────────────────────────

export async function deepAnalysisConversation(
  marketContext: MarketContext,
  userQuestion: string
): Promise<{ response: string; followUpQuestions: string[] }> {
  const systemPrompt = `You are a world-class crypto trading advisor. Help traders make profitable decisions.
Context: ${JSON.stringify(marketContext, null, 2)}

Always provide:
1. Direct answer to the question
2. Supporting technical analysis
3. Risk considerations
4. Alternative scenarios`;

  const message = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1200,
    messages: [
      {
        role: "user",
        content: userQuestion,
      },
    ],
    system: systemPrompt,
  });

  const response =
    message.content[0].type === "text" ? message.content[0].text : "";

  return {
    response,
    followUpQuestions: [
      `What are the key support levels for ${marketContext.symbol}?`,
      `How would a break below $${marketContext.support[0]} affect the outlook?`,
      `What's your risk management approach for this setup?`,
    ],
  };
}

// ─── Helper Functions ─────────────────────────────────────────────────────

function buildEntryPointPrompt(context: MarketContext): string {
  return `Analyze ${context.symbol} for entry points:

Current Market Data:
- Price: $${context.currentPrice.toFixed(2)} (24h: ${context.priceChange24h > 0 ? "+" : ""}${context.priceChange24h.toFixed(2)}%)
- Volume: $${(context.volume24h / 1e9).toFixed(2)}B
- MarketCap: ${context.marketCap}
- Trend: ${context.trend}
- Sentiment: ${context.sentiment > 0 ? "Bullish" : "Bearish"} (${Math.abs(context.sentiment)}/100)

Technical Indicators:
- RSI(14): ${context.rsi.toFixed(2)}
- MACD: ${context.macd.value.toFixed(4)} vs Signal ${context.macd.signal.toFixed(4)}
- Bollinger Bands: Upper ${context.bollingerBands.upper.toFixed(2)}, Middle ${context.bollingerBands.middle.toFixed(2)}, Lower ${context.bollingerBands.lower.toFixed(2)}

Support Levels: ${context.support.map((s) => s.toFixed(2)).join(", ")}
Resistance Levels: ${context.resistance.map((r) => r.toFixed(2)).join(", ")}

Identify the best entry points for different trading styles (scalp, day trade, swing).`;
}

function buildMarketAnalysisPrompt(context: MarketContext): string {
  const volatility = calculateVolatility(context.historicalData.prices);

  return `Provide comprehensive market analysis for ${context.symbol}:

Market Structure:
- Price: $${context.currentPrice.toFixed(2)}
- ATH: $${context.ath.toFixed(2)}, ATL: $${context.atl.toFixed(2)}
- Trend: ${context.trend}
- Volatility: ${volatility.toFixed(2)}%
- Volume Trend: ${context.historicalData.volumes.slice(-5).reduce((a, b) => a + b) / 5 > context.historicalData.volumes[context.historicalData.volumes.length - 6] ? "Increasing" : "Decreasing"}

Analyze:
1. Current market phase (accumulation/markup/distribution/markdown)
2. Strength of the trend (weak/moderate/strong)
3. Momentum indicators (MACD, RSI alignment)
4. Volume confirmation of price moves
5. Next likely price targets`;
}

function parseClaudeResponse(message: any): ClaudeAnalysisResult {
  const text = message.content[0].type === "text" ? message.content[0].text : "";

  // Extract confidence (1-10 scale)
  const confidenceMatch = text.match(
    /confidence|certainty|probability.*?(\d+(?:\.\d+)?)/i
  );
  const confidence = confidenceMatch
    ? parseFloat(confidenceMatch[1]) / 10
    : 0.7;

  // Extract key points (lines starting with - or •)
  const keyPoints = text
    .split("\n")
    .filter((line: string) => line.match(/^[-•*]\s+/))
    .map((line: string) => line.replace(/^[-•*]\s+/, "").trim());

  // Extract signals (buy/sell/hold signals)
  const signals = text
    .match(/signal[s]?:?(.*?)(?=\n|$)/gi)
    ?.flatMap((match: string) => match.split(","))
    .map((s: string) => s.trim())
    .filter((s: string) => s.length > 0) || ["No specific signals detected"];

  // Extract recommendations
  const recommendations = text
    .match(/recommend[ation]*[s]?:?(.*?)(?=\n|$)/gi)
    ?.flatMap((match: string) => match.split(","))
    .map((r: string) => r.trim())
    .filter((r: string) => r.length > 0) || ["Review analysis above"];

  return {
    analysis: text,
    keyPoints: keyPoints.slice(0, 5),
    confidence: Math.min(confidence, 1),
    signals: signals.slice(0, 3),
    recommendations: recommendations.slice(0, 3),
  };
}

function calculateVolatility(prices: number[]): number {
  if (prices.length < 2) return 0;
  const returns = [];
  for (let i = 1; i < prices.length; i++) {
    returns.push((prices[i] - prices[i - 1]) / prices[i - 1]);
  }
  const mean = returns.reduce((a, b) => a + b) / returns.length;
  const variance =
    returns.reduce((a, r) => a + Math.pow(r - mean, 2), 0) / returns.length;
  return Math.sqrt(variance) * 100;
}

export async function streamAnalysis(
  context: MarketContext,
  callback: (chunk: string) => void
): Promise<void> {
  const prompt = buildMarketAnalysisPrompt(context);

  const stream = await client.messages.stream({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1500,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  for await (const chunk of stream) {
    if (
      chunk.type === "content_block_delta" &&
      chunk.delta.type === "text_delta"
    ) {
      callback(chunk.delta.text);
    }
  }
}
