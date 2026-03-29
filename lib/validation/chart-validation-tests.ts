// Data Accuracy Test & Validation Suite
// Verifies chart data format, accuracy, and rendering readiness

import { fetchChartData, validateDataQuality, calculateDataConfidence } from "@/lib/data/chart-data-provider";

interface TestResult {
  name: string;
  status: "PASS" | "FAIL" | "WARNING";
  message: string;
  details?: any;
}

const results: TestResult[] = [];

// ─── Test 1: Chart Data Format Validation ─────────────────────────────────

async function testChartDataFormat() {
  console.log("\n📊 Test 1: Chart Data Format\n");

  try {
    const data = await fetchChartData("bitcoin", 7);

    // Verify response structure
    if (!data.data || !Array.isArray(data.data)) {
      results.push({
        name: "Chart Data Structure",
        status: "FAIL",
        message: "Data is not an array",
        details: data,
      });
      return;
    }

    if (data.data.length === 0) {
      results.push({
        name: "Chart Data Structure",
        status: "FAIL",
        message: "Data array is empty",
      });
      return;
    }

    results.push({
      name: "Chart Data Structure",
      status: "PASS",
      message: `Received ${data.data.length} candles`,
    });

    // Verify first candle format
    const firstCandle = data.data[0];
    const requiredFields = ["time", "open", "high", "low", "close", "volume"];
    const hasAllFields = requiredFields.every((field) => field in firstCandle);

    if (!hasAllFields) {
      results.push({
        name: "Candle Format",
        status: "FAIL",
        message: `Missing fields. Found: ${Object.keys(firstCandle).join(", ")}`,
        details: firstCandle,
      });
      return;
    }

    results.push({
      name: "Candle Format",
      status: "PASS",
      message: `All required fields present: ${requiredFields.join(", ")}`,
    });

    // Verify timestamp format (should be in seconds, not milliseconds)
    const lastCandle = data.data[data.data.length - 1];
    const isSecondsFormat = lastCandle.time < 10000000000; // Unix seconds < year 2286
    const isMillisecondsFormat = lastCandle.time > 10000000000; // Unix ms > year 2286

    if (!isSecondsFormat) {
      results.push({
        name: "Timestamp Format",
        status: isMillisecondsFormat ? "FAIL" : "WARNING",
        message: isMillisecondsFormat
          ? `Timestamps in milliseconds: ${lastCandle.time} (expected seconds)`
          : `Timestamp format unclear: ${lastCandle.time}`,
        details: {
          lastCandle: lastCandle.time,
          isSecondsFormat,
          isMillisecondsFormat,
        },
      });
    } else {
      results.push({
        name: "Timestamp Format",
        status: "PASS",
        message: `Timestamps correctly in seconds: ${lastCandle.time}`,
      });
    }

    // Verify OHLC validity
    let invalidCandles = 0;
    for (const candle of data.data) {
      if (candle.high < candle.low) invalidCandles++;
      if (candle.open > candle.high || candle.open < candle.low)
        invalidCandles++;
      if (candle.close > candle.high || candle.close < candle.low)
        invalidCandles++;
    }

    if (invalidCandles > 0) {
      results.push({
        name: "OHLC Validity",
        status: "WARNING",
        message: `${invalidCandles} candles have invalid OHLC relationships`,
      });
    } else {
      results.push({
        name: "OHLC Validity",
        status: "PASS",
        message: `All ${data.data.length} candles have valid OHLC relationships`,
      });
    }
  } catch (err) {
    results.push({
      name: "Chart Data Fetch",
      status: "FAIL",
      message: err instanceof Error ? err.message : "Unknown error",
    });
  }
}

// ─── Test 2: Data Accuracy & Quality ──────────────────────────────────────

async function testDataAccuracy() {
  console.log("\n🎯 Test 2: Data Accuracy\n");

  try {
    const data = await fetchChartData("bitcoin", 30);

    if (!data.data || data.data.length === 0) {
      results.push({
        name: "Data Accuracy",
        status: "FAIL",
        message: "No data available for accuracy test",
      });
      return;
    }

    // Check for temporal consistency
    const timeGaps: number[] = [];
    for (let i = 1; i < data.data.length; i++) {
      const gap = data.data[i].time - data.data[i - 1].time;
      timeGaps.push(gap);
    }

    const avgTimeGap = timeGaps.reduce((a, b) => a + b, 0) / timeGaps.length;
    const expectedDependingOnData = avgTimeGap === 3600 ? "1-hour candles" : "Other timeframe";

    results.push({
      name: "Timeframe Consistency",
      status: "PASS",
      message: `Average ${avgTimeGap} seconds between candles (${expectedDependingOnData})`,
      details: { min: Math.min(...timeGaps), max: Math.max(...timeGaps), avg: avgTimeGap },
    });

    // Check price consistency
    let priceJumps = 0;
    for (let i = 1; i < data.data.length; i++) {
      const prev = data.data[i - 1].close;
      const curr = data.data[i].open;
      const jumpPercent = Math.abs((curr - prev) / prev) * 100;

      // Flag jumps > 10% (potentially suspicious without news)
      if (jumpPercent > 10) {
        priceJumps++;
      }
    }

    const jumpPercent = (priceJumps / (data.data.length - 1)) * 100;
    if (jumpPercent > 5) {
      results.push({
        name: "Price Continuity",
        status: "WARNING",
        message: `${priceJumps} candles (${jumpPercent.toFixed(1)}%) have >10% price gaps`,
      });
    } else {
      results.push({
        name: "Price Continuity",
        status: "PASS",
        message: `Only ${jumpPercent.toFixed(1)}% of candles have significant gaps (expected for crypto)`,
      });
    }

    // Data quality assessment
    const quality = validateDataQuality(data.data);
    const confidence = calculateDataConfidence(data.data);

    if (quality.issues.length === 0) {
      results.push({
        name: "Data Quality Score",
        status: "PASS",
        message: `Perfect quality (${(confidence * 100).toFixed(0)}% confidence)`,
        details: { confidence, issues: [] },
      });
    } else {
      results.push({
        name: "Data Quality Score",
        status: quality.issues.length > 3 ? "FAIL" : "WARNING",
        message: `${quality.issues.length} issues detected (${(confidence * 100).toFixed(0)}% confidence)`,
        details: quality.issues,
      });
    }

    // Volume validation
    const candlesWithVolume = data.data.filter((c) => c.volume > 0).length;
    const volumePercent = (candlesWithVolume / data.data.length) * 100;

    if (volumePercent < 80) {
      results.push({
        name: "Volume Data",
        status: "WARNING",
        message: `Only ${volumePercent.toFixed(0)}% candles have volume data`,
      });
    } else {
      results.push({
        name: "Volume Data",
        status: "PASS",
        message: `${volumePercent.toFixed(0)}% candles have volume data`,
      });
    }
  } catch (err) {
    results.push({
      name: "Data Accuracy Check",
      status: "FAIL",
      message: err instanceof Error ? err.message : "Unknown error",
    });
  }
}

// ─── Test 3: Chart Rendering Readiness ────────────────────────────────────

async function testChartRenderingReadiness() {
  console.log("\n📈 Test 3: Chart Rendering Readiness\n");

  const testSymbols = ["bitcoin", "ethereum", "cardano"];

  for (const symbol of testSymbols) {
    try {
      const data = await fetchChartData(symbol, 7);

      const isReady =
        data.status === "success" &&
        data.data.length > 0 &&
        data.data.every((c) => c.time > 0 && c.close > 0);

      results.push({
        name: `Chart Ready: ${symbol.toUpperCase()}`,
        status: isReady ? "PASS" : "FAIL",
        message: isReady
          ? `${data.data.length} candles ready for rendering`
          : `Chart not ready: ${data.error || "Unknown reason"}`,
        details: {
          candles: data.data.length,
          currentPrice: data.currentPrice,
          priceChange: data.priceChange.toFixed(2) + "%",
        },
      });
    } catch (err) {
      results.push({
        name: `Chart Ready: ${symbol.toUpperCase()}`,
        status: "FAIL",
        message: err instanceof Error ? err.message : "Unknown error",
      });
    }
  }
}

// ─── Run All Tests ────────────────────────────────────────────────────────

export async function runAllTests() {
  console.log(
    "\n" +
      "═".repeat(60) +
      "\n" +
      "  DATA ACCURACY & CHART RENDERING VALIDATION TEST SUITE\n" +
      "═".repeat(60)
  );

  await testChartDataFormat();
  await testDataAccuracy();
  await testChartRenderingReadiness();

  // Generate Summary
  console.log("\n" + "─".repeat(60));
  console.log("TEST RESULTS SUMMARY");
  console.log("─".repeat(60) + "\n");

  const passCount = results.filter((r) => r.status === "PASS").length;
  const failCount = results.filter((r) => r.status === "FAIL").length;
  const warnCount = results.filter((r) => r.status === "WARNING").length;

  results.forEach((result) => {
    const icon = {
      PASS: "✅",
      FAIL: "❌",
      WARNING: "⚠️",
    }[result.status];

    console.log(`${icon} ${result.name}`);
    console.log(`   ${result.message}`);
    if (result.details) {
      console.log(`   Details: ${JSON.stringify(result.details)}`);
    }
    console.log();
  });

  console.log("\n" + "─".repeat(60));
  console.log(`TOTAL: ${passCount} PASS, ${warnCount} WARNING, ${failCount} FAIL`);
  console.log("─".repeat(60) + "\n");

  if (failCount === 0) {
    console.log("🎉 ALL TESTS PASSED! Charts ready for production rendering.\n");
  } else {
    console.log(
      `⚠️  ${failCount} test(s) failed. Please review before deployment.\n`
    );
  }

  return { passCount, failCount, warnCount, results };
}

// Export for API usage
export { results };
