"use client";
import React, { useEffect, useState } from "react";
import { TrendingUp, AlertCircle, Target, Activity } from "lucide-react";
import type { TradeSetup } from "@/lib/prediction/entry-point-detector";

interface EntryPointsCardProps {
  symbol: string;
  timeframe?: "5m" | "15m" | "1h" | "4h" | "1d";
  currentPrice?: number;
  onRefresh?: () => void;
}

export default function EntryPointsCard({
  symbol,
  timeframe = "4h",
  currentPrice = 0,
  onRefresh,
}: EntryPointsCardProps) {
  const [setups, setSetups] = useState<TradeSetup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSetup, setSelectedSetup] = useState<TradeSetup | null>(null);

  useEffect(() => {
    fetchEntryPoints();
  }, [symbol, timeframe]);

  const fetchEntryPoints = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `/api/analysis/entry-points?symbol=${symbol}&timeframe=${timeframe}&minConfidence=0.65`
      );

      if (!response.ok) throw new Error("Failed to fetch entry points");

      const data = await response.json();
      setSetups(data.setups || []);
      if (data.setups.length > 0) {
        setSelectedSetup(data.setups[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const getConfidenceColor = (confidence: number): string => {
    if (confidence >= 0.75) return "text-emerald-400";
    if (confidence >= 0.65) return "text-yellow-400";
    return "text-orange-400";
  };

  const getSetupIcon = (setupType: string) => {
    if (setupType.includes("Support")) return "📍";
    if (setupType.includes("Resistance")) return "🚀";
    if (setupType.includes("MA")) return "📊";
    if (setupType.includes("Volume")) return "📈";
    if (setupType.includes("Bollinger")) return "📉";
    if (setupType.includes("MACD")) return "📈";
    return "🎯";
  };

  if (loading) {
    return (
      <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-slate-700 rounded w-1/4"></div>
          <div className="h-12 bg-slate-700 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-950/30 border border-red-700 rounded-lg p-6">
        <div className="flex items-center gap-2 text-red-400">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <TrendingUp className="text-emerald-400" size={24} />
          <div>
            <h3 className="text-lg font-semibold text-white">Entry Points</h3>
            <p className="text-xs text-slate-400">{symbol} • {timeframe}</p>
          </div>
        </div>
        <button
          onClick={() => {
            fetchEntryPoints();
            onRefresh?.();
          }}
          className="px-3 py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded text-slate-300"
        >
          Refresh
        </button>
      </div>

      {/* Setup Tabs */}
      {setups.length > 0 ? (
        <div className="space-y-4">
          {/* Tab Navigation */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {setups.slice(0, 5).map((setup, idx) => (
              <button
                key={setup.id}
                onClick={() => setSelectedSetup(setup)}
                className={`px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedSetup?.id === setup.id
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {getSetupIcon(setup.setupType)} {setup.setupType.split(" ")[0]}
              </button>
            ))}
          </div>

          {/* Selected Setup Details */}
          {selectedSetup && (
            <div className="space-y-4 p-4 bg-slate-800/50 rounded-lg border border-slate-600">
              {/* Setup Type and Confidence */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white font-semibold">{selectedSetup.setupType}</p>
                  <p className="text-xs text-slate-400">{selectedSetup.reasoning}</p>
                </div>
                <div
                  className={`text-right ${getConfidenceColor(
                    selectedSetup.confidence
                  )}`}
                >
                  <p className="text-2xl font-bold">
                    {(selectedSetup.confidence * 100).toFixed(0)}%
                  </p>
                  <p className="text-xs">Confidence</p>
                </div>
              </div>

              {/* Price Levels */}
              <div className="grid grid-cols-3 gap-3">
                {/* Entry */}
                <div className="p-3 bg-slate-700/50 rounded">
                  <p className="text-xs text-slate-400 mb-1">Entry</p>
                  <p className="text-lg font-bold text-emerald-400">
                    ${selectedSetup.entryPrice.toFixed(2)}
                  </p>
                  {currentPrice > 0 && (
                    <p className="text-xs text-slate-400 mt-1">
                      {((selectedSetup.entryPrice - currentPrice) / currentPrice * 100).toFixed(
                        2
                      )}%
                    </p>
                  )}
                </div>

                {/* Stop Loss */}
                <div className="p-3 bg-red-950/50 rounded">
                  <p className="text-xs text-slate-400 mb-1">Stop Loss</p>
                  <p className="text-lg font-bold text-red-400">
                    ${selectedSetup.stopLoss.toFixed(2)}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    -{((selectedSetup.entryPrice - selectedSetup.stopLoss) / selectedSetup.entryPrice * 100).toFixed(2)}%
                  </p>
                </div>

                {/* Target */}
                <div className="p-3 bg-emerald-950/50 rounded">
                  <p className="text-xs text-slate-400 mb-1">Target</p>
                  <p className="text-lg font-bold text-emerald-400">
                    ${selectedSetup.targetPrice.toFixed(2)}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    +{((selectedSetup.targetPrice - selectedSetup.entryPrice) / selectedSetup.entryPrice * 100).toFixed(2)}%
                  </p>
                </div>
              </div>

              {/* Risk-Reward Ratio */}
              <div className="flex items-center justify-between p-3 bg-slate-700/50 rounded">
                <div className="flex items-center gap-2">
                  <Target size={18} className="text-amber-400" />
                  <span className="text-sm text-slate-300">Risk-Reward Ratio</span>
                </div>
                <span className="text-lg font-bold text-amber-400">
                  1:{selectedSetup.riskReward.toFixed(2)}
                </span>
              </div>

              {/* Secondary & Tertiary Targets */}
              {(selectedSetup.secondaryTarget || selectedSetup.tertiaryTarget) && (
                <div className="grid grid-cols-2 gap-3">
                  {selectedSetup.secondaryTarget && (
                    <div className="p-3 bg-slate-700/50 rounded">
                      <p className="text-xs text-slate-400">Target 2</p>
                      <p className="text-base font-semibold text-emerald-400">
                        ${selectedSetup.secondaryTarget.toFixed(2)}
                      </p>
                    </div>
                  )}
                  {selectedSetup.tertiaryTarget && (
                    <div className="p-3 bg-slate-700/50 rounded">
                      <p className="text-xs text-slate-400">Target 3</p>
                      <p className="text-base font-semibold text-emerald-400">
                        ${selectedSetup.tertiaryTarget.toFixed(2)}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Metadata */}
              {selectedSetup.metadata && (
                <div className="p-3 bg-slate-700/50 rounded space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">RSI</span>
                    <span className="font-semibold text-white">
                      {selectedSetup.metadata.rsi.toFixed(1)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Volume Profile</span>
                    <span className="font-semibold text-white">
                      {selectedSetup.metadata.volumeProfile}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Summary Stats */}
          <div className="grid grid-cols-3 gap-3 p-4 bg-slate-800/50 rounded">
            <div className="text-center">
              <p className="text-2xl font-bold text-white">{setups.length}</p>
              <p className="text-xs text-slate-400">Total Setups</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-emerald-400">
                {setups.filter((s) => s.confidence >= 0.75).length}
              </p>
              <p className="text-xs text-slate-400">High Quality</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-amber-400">
                {(
                  setups.reduce((sum, s) => sum + s.riskReward, 0) / setups.length
                ).toFixed(2)}
              </p>
              <p className="text-xs text-slate-400">Avg R:R</p>
            </div>
          </div>

          {/* Risk Disclaimer */}
          <div className="p-3 bg-amber-950/30 border border-amber-700/50 rounded">
            <p className="text-xs text-amber-200 flex items-center gap-2">
              <Activity size={14} />
              Always use stop losses. Risk management is key to profitability.
            </p>
          </div>
        </div>
      ) : (
        <div className="text-center py-8">
          <p className="text-slate-400">No high-quality entry points found at the moment.</p>
          <p className="text-xs text-slate-500 mt-2">Try different timeframe or check back later.</p>
        </div>
      )}
    </div>
  );
}
