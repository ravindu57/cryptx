// Endpoint to verify data accuracy and chart rendering quality
import { NextRequest, NextResponse } from "next/server";
import {
  fetchChartData,
  validateDataQuality,
  calculateDataConfidence,
} from "@/lib/data/chart-data-provider";

export const dynamic = "force-dynamic";

interface ValidationReport {
  status: "healthy" | "degraded" | "critical";
  timestamp: string;
  tests: {
    dataFormat: { passed: boolean; message: string };
    timestampFormat: { passed: boolean; message: string };
    ohlcValidity: { passed: boolean; message: string };
    dataCompleteness: { passed: boolean; message: string };
    chartsReady: { symbols: string[]; passed: boolean };
  };
  summary: {
    totalTests: number;
    passed: number;
    failed: number;
    confidence: number;
  };
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const report: ValidationReport = {
      status: "healthy",
      timestamp: new Date().toISOString(),
      tests: {
        dataFormat: { passed: false, message: "" },
        timestampFormat: { passed: false, message: "" },
        ohlcValidity: { passed: false, message: "" },
        dataCompleteness: { passed: false, message: "" },
        chartsReady: { symbols: [], passed: false },
      },
      summary: {
        totalTests: 5,
        passed: 0,
        failed: 0,
        confidence: 0,
      },
    };

    // Test 1: Data Format
    console.log("[Validation] Testing data format...");
    const bitcoinData = await fetchChartData("bitcoin", 7);

    if (
      bitcoinData.status === "success" &&
      bitcoinData.data.length > 0 &&
      Object.keys(bitcoinData.data[0]).includes("time")
    ) {
      report.tests.dataFormat = {
        passed: true,
        message: `✅ Data format correct: ${bitcoinData.data.length} candles received`,
      };
      report.summary.passed++;
    } else {
      report.tests.dataFormat = {
        passed: false,
        message: `❌ Data format issue: ${bitcoinData.error || "Invalid structure"}`,
      };
      report.summary.failed++;
      report.status = "critical";
    }

    // Test 2: Timestamp Format
    console.log("[Validation] Testing timestamp format...");
    if (bitcoinData.data.length > 0) {
      const lastCandle = bitcoinData.data[bitcoinData.data.length - 1];
      const isSeconds = lastCandle.time < 10000000000;

      if (isSeconds) {
        report.tests.timestampFormat = {
          passed: true,
          message: `✅ Timestamps in seconds: ${lastCandle.time}`,
        };
        report.summary.passed++;
      } else {
        report.tests.timestampFormat = {
          passed: false,
          message: `❌ Timestamps appear to be in milliseconds: ${lastCandle.time}`,
        };
        report.summary.failed++;
        report.status = "critical";
      }
    }

    // Test 3: OHLC Validity
    console.log("[Validation] Testing OHLC validity...");
    if (bitcoinData.data.length > 0) {
      let invalidCount = 0;

      for (const candle of bitcoinData.data) {
        if (
          candle.high < candle.low ||
          candle.open > candle.high ||
          candle.open < candle.low ||
          candle.close > candle.high ||
          candle.close < candle.low
        ) {
          invalidCount++;
        }
      }

      if (invalidCount === 0) {
        report.tests.ohlcValidity = {
          passed: true,
          message: `✅ All ${bitcoinData.data.length} candles have valid OHLC relationships`,
        };
        report.summary.passed++;
      } else {
        report.tests.ohlcValidity = {
          passed: false,
          message: `⚠️ ${invalidCount} invalid candles detected`,
        };
        report.summary.failed++;
        report.status = "degraded";
      }
    }

    // Test 4: Data Completeness
    console.log("[Validation] Testing data completeness...");
    if (bitcoinData.data.length > 0) {
      const quality = validateDataQuality(bitcoinData.data);
      const confidence = calculateDataConfidence(bitcoinData.data);

      if (quality.isValid && confidence > 0.7) {
        report.tests.dataCompleteness = {
          passed: true,
          message: `✅ Data quality score: ${(confidence * 100).toFixed(0)}%`,
        };
        report.summary.passed++;
        report.summary.confidence = confidence;
      } else {
        report.tests.dataCompleteness = {
          passed: false,
          message: `⚠️ Data has issues: ${quality.issues.join("; ") || "Quality score too low"}`,
        };
        report.summary.failed++;
        report.status = "degraded";
        report.summary.confidence = confidence;
      }
    }

    // Test 5: Multiple Charts Ready
    console.log("[Validation] Testing chart rendering readiness...");
    const testSymbols = ["bitcoin", "ethereum", "cardano"];
    const readySymbols: string[] = [];

    for (const symbol of testSymbols) {
      try {
        const data = await fetchChartData(symbol, 7);
        if (data.status === "success" && data.data.length > 0) {
          readySymbols.push(symbol);
        }
      } catch (err) {
        console.error(`[Validation] Error fetching ${symbol}:`, err);
      }
    }

    if (readySymbols.length === testSymbols.length) {
      report.tests.chartsReady = {
        symbols: readySymbols,
        passed: true,
      };
      report.summary.passed++;
    } else {
      report.tests.chartsReady = {
        symbols: readySymbols,
        passed: false,
      };
      report.summary.failed++;
      if (readySymbols.length === 0) {
        report.status = "critical";
      } else {
        report.status = "degraded";
      }
    }

    // Determine final status
    if (report.summary.failed === 0) {
      report.status = "healthy";
    } else if (report.summary.failed <= 2) {
      report.status = "degraded";
    } else {
      report.status = "critical";
    }

    console.log(
      `[Validation] Report generated: ${report.status} (${report.summary.passed}/${report.summary.totalTests} passed)`
    );

    return NextResponse.json(report, {
      status: report.status === "critical" ? 503 : 200,
    });
  } catch (error) {
    console.error("[Validation] Error creating report:", error);
    return NextResponse.json(
      {
        status: "critical",
        error: "Validation check failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
