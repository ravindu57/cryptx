// API Route: AI Market Analysis
// POST /api/analysis/ai
// Uses Claude LLM for deep market insights

import { NextRequest, NextResponse } from 'next/server';
import { analyzeEntryPoints, analyzeMarket, analyzeSentiment, MarketContext } from '@/lib/ai/claude-service';
import { generateRAGPrompt, retrieveContext, initializeRAG } from '@/lib/rag/knowledge-base';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { symbol, analysisType = 'market_analysis', marketData } = body;

    // Initialize RAG if needed
    initializeRAG();

    // Build market context
    const context: MarketContext = {
      symbol,
      currentPrice: marketData?.currentPrice || 0,
      priceChange24h: marketData?.priceChange24h || 0,
      volume24h: marketData?.volume24h || 0,
      marketCap: marketData?.marketCap || 'N/A',
      ath: marketData?.ath || 0,
      atl: marketData?.atl || 0,
      rsi: marketData?.rsi || 50,
      macd: marketData?.macd || { value: 0, signal: 0, histogram: 0 },
      bollingerBands: marketData?.bollingerBands || {
        upper: 0,
        middle: 0,
        lower: 0,
      },
      support: marketData?.support || [],
      resistance: marketData?.resistance || [],
      trend: marketData?.trend || 'NEUTRAL',
      sentiment: marketData?.sentiment || 0,
      historicalData: {
        prices: marketData?.prices || [],
        volumes: marketData?.volumes || [],
        dates: marketData?.dates || [],
      },
    };

    let result;

    if (analysisType === 'entry_point') {
      result = await analyzeEntryPoints(context);
    } else if (analysisType === 'sentiment') {
      result = await analyzeSentiment(
        symbol,
        marketData?.headlines || [],
        {
          mentions: marketData?.mentions || 0,
          sentiment: marketData?.sentiment || 0,
        }
      );
    } else {
      // Default: market analysis
      result = await analyzeMarket(context);
    }

    // Retrieve RAG context for enhancement
    const ragContext = retrieveContext({
      symbol,
      rsi: context.rsi,
      volatility: Math.abs(context.priceChange24h),
      trend: context.trend,
      pattern: marketData?.detectedPattern || 'unknown',
    });

    return NextResponse.json({
      symbol,
      timestamp: Date.now(),
      analysisType,
      analysis: result.analysis,
      keyPoints: result.keyPoints,
      signals: result.signals,
      recommendations: result.recommendations,
      confidence: result.confidence,
      ragEnhancement: {
        relevantPatterns: ragContext.relevantPatterns.slice(0, 3),
        historicalAccuracy: ragContext.historicalAccuracy,
        recommendedTimeframe: ragContext.recommendedTimeframe,
      },
    });
  } catch (err) {
    console.error('[AI Analysis API] Error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get('symbol') || 'BTCUSDT';
  const question = searchParams.get('question') || 'What is the market outlook?';

  try {
    initializeRAG();

    // Generate RAG-enhanced prompt
    const ragPrompt = generateRAGPrompt(
      {
        symbol,
        rsi: 50,
        volatility: 2,
        trend: 'NEUTRAL',
        pattern: 'unknown',
      },
      question
    );

    // In a real implementation, you would call Claude here
    // For now, return a template response

    return NextResponse.json({
      symbol,
      question,
      ragEnhanced: true,
      prompt: ragPrompt,
      message: 'Use POST request with detailed market data for full analysis',
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
