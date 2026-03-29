// TradingView Webhook Provider
// Receives alerts from TradingView and processes them for CryptoVision

export interface TVAlert {
  symbol: string;
  price: number;
  action: "BUY" | "SELL" | "CLOSE_LONG" | "CLOSE_SHORT";
  quantity?: number;
  comment?: string;
  time: number;
}

export interface TVWebhookPayload {
  passphrase: string;
  symbol: string;
  price: number;
  action: string;
  time: string;
  comment?: string;
}

// In-memory alert queue (use Redis in production)
const alertQueue: TVAlert[] = [];

const MAX_QUEUE_SIZE = 1000;

// ─── Webhook Handler ──────────────────────────────────────────────────────

export function handleTVWebhook(payload: TVWebhookPayload): {
  success: boolean;
  message: string;
} {
  // Verify passphrase matches env variable
  if (payload.passphrase !== process.env.TRADINGVIEW_WEBHOOK_PASSPHRASE) {
    return {
      success: false,
      message: "Invalid passphrase",
    };
  }

  // Parse the alert
  const alert: TVAlert = {
    symbol: parseSymbol(payload.symbol),
    price: parseFloat(String(payload.price)),
    action: normalizeAction(payload.action),
    comment: payload.comment,
    time: Date.now(),
  };

  // Validate
  if (!alert.symbol || !alert.price || !alert.action) {
    return {
      success: false,
      message: "Invalid payload format",
    };
  }

  // Add to queue
  if (alertQueue.length < MAX_QUEUE_SIZE) {
    alertQueue.push(alert);
    console.log(`[TradingView] Alert received: ${alert.action} ${alert.symbol} @ $${alert.price}`);
    return {
      success: true,
      message: "Alert processed",
    };
  }

  return {
    success: false,
    message: "Alert queue full",
  };
}

// ─── Retrieve Alerts ──────────────────────────────────────────────────────

export function getNextAlert(): TVAlert | null {
  return alertQueue.shift() || null;
}

export function peekAlerts(count = 10): TVAlert[] {
  return alertQueue.slice(0, count);
}

export function getAlertStats(): {
  queueLength: number;
  buyCount: number;
  sellCount: number;
} {
  return {
    queueLength: alertQueue.length,
    buyCount: alertQueue.filter((a) => a.action.includes("BUY")).length,
    sellCount: alertQueue.filter((a) => a.action.includes("SELL")).length,
  };
}

// ─── Alert Processing ─────────────────────────────────────────────────────

export async function processAlert(alert: TVAlert): Promise<{
  processed: boolean;
  signal: string;
  recommendation: string;
}> {
  // Convert TradingView alert to trading signal
  const signal = await convertAlertToSignal(alert);

  return {
    processed: true,
    signal,
    recommendation: generateRecommendation(alert),
  };
}

// ─── Helper Functions ─────────────────────────────────────────────────────

function parseSymbol(tvSymbol: string): string {
  // TradingView format: BINANCE:BTCUSDT or CRYPTOCOMPARE:BTC
  if (tvSymbol.includes(":")) {
    return tvSymbol.split(":")[1] || tvSymbol;
  }
  return tvSymbol;
}

function normalizeAction(action: string): TVAlert["action"] {
  const upper = action.toUpperCase();
  if (upper.includes("BUY") || upper.includes("LONG")) return "BUY";
  if (upper.includes("SELL") || upper.includes("SHORT")) return "SELL";
  if (upper.includes("CLOSE") && upper.includes("LONG")) return "CLOSE_LONG";
  if (upper.includes("CLOSE") && upper.includes("SHORT")) return "CLOSE_SHORT";
  return "BUY"; // default
}

async function convertAlertToSignal(alert: TVAlert): Promise<string> {
  let signal = "";

  switch (alert.action) {
    case "BUY":
      signal = `BULLISH_ENTRY_${alert.symbol}_${alert.price.toFixed(2)}`;
      break;
    case "SELL":
      signal = `BEARISH_ENTRY_${alert.symbol}_${alert.price.toFixed(2)}`;
      break;
    case "CLOSE_LONG":
      signal = `TP_LONG_${alert.symbol}`;
      break;
    case "CLOSE_SHORT":
      signal = `TP_SHORT_${alert.symbol}`;
      break;
  }

  return signal;
}

function generateRecommendation(alert: TVAlert): string {
  const baseRec = `${alert.action} ${alert.symbol} at $${alert.price.toFixed(2)}`;

  if (alert.comment) {
    return `${baseRec} - Note: ${alert.comment}`;
  }

  return baseRec;
}

// ─── TradingView Chart Integration Types ────────────────────────────────

export interface TVChartData {
  bars: Array<{
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
  }>;
  status: "ok" | "error";
}

// Example: Generate TradingView Lightweight Chart compatible data
export function formatChartData(
  prices: number[],
  volumes: number[],
  timestamps: number[]
): TVChartData {
  const bars = [];

  for (let i = 1; i < prices.length; i++) {
    const high = Math.max(prices[i - 1], prices[i]);
    const low = Math.min(prices[i - 1], prices[i]);

    bars.push({
      time: Math.floor(timestamps[i] / 1000), // TradingView uses seconds
      open: prices[i - 1],
      high,
      low,
      close: prices[i],
      volume: volumes[i] || 0,
    });
  }

  return {
    bars,
    status: "ok",
  };
}
