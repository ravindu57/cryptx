"use client";
import React, { useState } from "react";
import { Sparkles, AlertCircle, Zap, TrendingUp } from "lucide-react";

interface AIAnalysisResult {
  analysis: string;
  keyPoints: string[];
  signals: string[];
  recommendations: string[];
  confidence: number;
  ragEnhancement?: {
    relevantPatterns: any[];
    historicalAccuracy: number;
    recommendedTimeframe: string;
  };
}

interface AIAnalysisPanelProps {
  symbol: string;
  marketData?: any;
  onAnalyze?: () => void;
}

export default function AIAnalysisPanel({
  symbol,
  marketData,
  onAnalyze,
}: AIAnalysisPanelProps) {
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  const performAnalysis = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch("/api/analysis/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symbol,
          analysisType: "market_analysis",
          marketData: marketData || {
            currentPrice: 0,
            priceChange24h: 0,
            volume24h: 0,
            rsi: 50,
            trend: "NEUTRAL",
            sentiment: 0,
          },
        }),
      });

      if (!response.ok) throw new Error("Failed to get AI analysis");

      const data = await response.json();
      setAnalysis(data);
      onAnalyze?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const getSignalColor = (signal: string): string => {
    if (signal.includes("BULLISH") || signal.includes("BUY")) {
      return "bg-emerald-600 text-emerald-100";
    }
    if (signal.includes("BEARISH") || signal.includes("SELL")) {
      return "bg-red-600 text-red-100";
    }
    return "bg-slate-600 text-slate-100";
  };

  return (
    <div className="bg-slate-900/50 border border-slate-700 rounded-lg overflow-hidden">
      {/* Header */}
      <div
        className="p-6 cursor-pointer hover:bg-slate-800/50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Sparkles className="text-purple-400" size={24} />
            <div>
              <h3 className="text-lg font-semibold text-white">AI Market Analysis</h3>
              <p className="text-xs text-slate-400">Powered by Claude LLM</p>
            </div>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              performAnalysis();
            }}
            disabled={loading}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            {loading ? "Analyzing..." : "Analyze"}
          </button>
        </div>
      </div>

      {/* Expanded Content */}
      {expanded && (
        <div className="border-t border-slate-700 p-6 space-y-6">
          {error && (
            <div className="p-4 bg-red-950/30 border border-red-700 rounded flex items-start gap-3">
              <AlertCircle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-red-200 font-medium">Analysis Error</p>
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            </div>
          )}

          {analysis ? (
            <>
              {/* Main Analysis */}
              <div className="space-y-3">
                <h4 className="font-semibold text-white flex items-center gap-2">
                  <TrendingUp size={18} className="text-purple-400" />
                  Analysis
                </h4>
                <p className="text-slate-300 text-sm leading-relaxed">
                  {analysis.analysis}
                </p>
              </div>

              {/* Key Points */}
              {analysis.keyPoints.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-semibold text-white">Key Points</h4>
                  <ul className="space-y-2">
                    {analysis.keyPoints.map((point, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 p-3 bg-slate-800/50 rounded"
                      >
                        <span className="text-purple-400 font-bold flex-shrink-0">
                          •
                        </span>
                        <span className="text-slate-300 text-sm">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Signals */}
              {analysis.signals.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-semibold text-white flex items-center gap-2">
                    <Zap size={18} className="text-amber-400" />
                    Signals
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {analysis.signals.map((signal, idx) => (
                      <span
                        key={idx}
                        className={`px-3 py-1 rounded-full text-xs font-medium ${getSignalColor(
                          signal
                        )}`}
                      >
                        {signal}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommendations */}
              {analysis.recommendations.length > 0 && (
                <div className="space-y-3 p-4 bg-purple-950/30 border border-purple-700/50 rounded">
                  <h4 className="font-semibold text-white">Recommendations</h4>
                  <ul className="space-y-2">
                    {analysis.recommendations.map((rec, idx) => (
                      <li key={idx} className="text-purple-200 text-sm flex items-start gap-2">
                        <span className="text-purple-400 font-bold">✓</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* RAG Enhancement */}
              {analysis.ragEnhancement && (
                <div className="space-y-3 p-4 bg-slate-800/50 rounded border border-slate-600">
                  <h4 className="font-semibold text-white text-sm">Historical Context</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-slate-400 mb-1">Similar Patterns Found</p>
                      <p className="text-lg font-bold text-emerald-400">
                        {analysis.ragEnhancement.relevantPatterns.length}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 mb-1">Historical Accuracy</p>
                      <p className="text-lg font-bold text-emerald-400">
                        {(analysis.ragEnhancement.historicalAccuracy * 100).toFixed(1)}%
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 pt-2">
                    📊 Recommended timeframe: <strong>{analysis.ragEnhancement.recommendedTimeframe}</strong>
                  </p>
                </div>
              )}

              {/* Confidence */}
              <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded">
                <p className="text-slate-300 text-sm">Overall Confidence</p>
                <div className="flex items-center gap-3">
                  <div className="w-32 h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-purple-600 rounded-full"
                      style={{ width: `${analysis.confidence * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-lg font-bold text-purple-400">
                    {(analysis.confidence * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-8">
              <p className="text-slate-400">
                Click "Analyze" to get AI-powered market insights using Claude
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
