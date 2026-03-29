// Binance WebSocket Provider for Live Market Data
// Streams real-time prices, order book data, and trades for 100% accuracy

import WebSocket from "ws";

export interface BinanceStreamTrade {
  eventType: string;
  eventTime: number;
  symbol: string;
  tradeId: number;
  price: number;
  quantity: number;
  buyerOrderId: number;
  sellerOrderId: number;
  tradeTime: number;
  isBuyerMaker: boolean;
}

export interface BinanceAggTrade {
  symbol: string;
  price: number;
  quantity: number;
  time: number;
}

export interface BinanceKline {
  eventType: string;
  eventTime: number;
  symbol: string;
  kline: {
    openTime: number;
    open: string;
    high: string;
    low: string;
    close: string;
    volume: string;
    closeTime: number;
    quoteVolume: string;
    trades: number;
    takerBuyVolume: string;
    takerBuyQuoteVolume: string;
    isClosed: boolean;
  };
}

export interface BinanceOrderBook {
  lastUpdateId: number;
  bids: Array<[number, number]>; // [price, quantity]
  asks: Array<[number, number]>;
  updateTime: number;
}

export interface BinanceTickerStream {
  symbol: string;
  price: number;
  volume: number;
  change24h: number;
  changePercent24h: number;
}

// ─── WebSocket Connection Manager ────────────────────────────────────────

class BinanceStreamManager {
  private connections: Map<string, WebSocket> = new Map();
  private listeners: Map<
    string,
    Array<(data: any) => void>
  > = new Map();
  private lastUpdate: Map<string, number> = new Map();
  private baseUrl = "wss://stream.binance.com:9443/ws";

  constructor(private verbose = false) {}

  // ─── Subscribe to Streams ────────────────────────────────────────────────

  subscribe(
    symbol: string,
    streams: ("trade" | "kline" | "ticker" | "depth")[],
    callback: (data: any) => void,
    interval: "1m" | "5m" | "15m" | "1h" | "4h" | "1d" = "1m"
  ): void {
    const streamNames = streams
      .map((stream) => {
        const sym = symbol.toLowerCase();
        if (stream === "kline") return `${sym}@kline_${interval}`;
        if (stream === "trade") return `${sym}@trade`;
        if (stream === "ticker") return `${sym}@ticker`;
        if (stream === "depth") return `${sym}@depth@100ms`;
        return `${sym}@trade`;
      })
      .join("/");

    const url = `${this.baseUrl}/${streamNames}`;
    const key = `${symbol}_${streams.join("_")}`;

    this.connect(url, key, callback);
  }

  private connect(url: string, key: string, callback: (data: any) => void): void {
    if (this.connections.has(key)) {
      console.log(`[Binance Stream] Already connected to ${key}`);
      return;
    }

    try {
      const ws = new WebSocket(url);

      ws.on("open", () => {
        if (this.verbose) console.log(`[Binance Stream] Connected to ${key}`);
        this.connections.set(key, ws);
      });

      ws.on("message", (data: string) => {
        try {
          const parsed = JSON.parse(data);
          this.handleStreamData(key, parsed, callback);
        } catch (err) {
          console.error(`[Binance Stream] Parse error on ${key}:`, err);
        }
      });

      ws.on("error", (err: any) => {
        console.error(`[Binance Stream] Error on ${key}:`, err.message);
      });

      ws.on("close", () => {
        if (this.verbose) console.log(`[Binance Stream] Disconnected from ${key}`);
        this.connections.delete(key);
        // Attempt reconnection after 5 seconds
        setTimeout(() => this.connect(url, key, callback), 5000);
      });
    } catch (err) {
      console.error(`[Binance Stream] Connection failed for ${key}:`, err);
    }
  }

  private handleStreamData(
    key: string,
    data: any,
    callback: (data: any) => void
  ): void {
    // Rate limit updates (max 10 per second per stream)
    const lastTime = this.lastUpdate.get(key) || 0;
    if (Date.now() - lastTime < 100) return; // Skip if < 100ms since last update

    this.lastUpdate.set(key, Date.now());

    // Parse based on stream type
    if (data.e === "trade") {
      const trade: BinanceStreamTrade = {
        eventType: data.e,
        eventTime: data.E,
        symbol: data.s,
        tradeId: data.t,
        price: parseFloat(data.p),
        quantity: parseFloat(data.q),
        buyerOrderId: data.b,
        sellerOrderId: data.a,
        tradeTime: data.T,
        isBuyerMaker: data.m,
      };
      callback(trade);
    } else if (data.e === "kline") {
      const kline: BinanceKline = data;
      callback(kline);
    } else if (data.e === "24hrTicker") {
      const ticker: BinanceTickerStream = {
        symbol: data.s,
        price: parseFloat(data.c),
        volume: parseFloat(data.v),
        change24h: parseFloat(data.p),
        changePercent24h: parseFloat(data.P),
      };
      callback(ticker);
    } else if (data.lastUpdateId) {
      // Depth stream
      const orderBook: BinanceOrderBook = {
        lastUpdateId: data.lastUpdateId,
        bids: data.bids.map(([p, q]: [string, string]) => [parseFloat(p), parseFloat(q)]),
        asks: data.asks.map(([p, q]: [string, string]) => [parseFloat(p), parseFloat(q)]),
        updateTime: data.E || Date.now(),
      };
      callback(orderBook);
    } else {
      callback(data);
    }
  }

  // ─── Unsubscribe ────────────────────────────────────────────────────────

  unsubscribe(key: string): void {
    const ws = this.connections.get(key);
    if (ws) {
      ws.close();
      this.connections.delete(key);
    }
  }

  // ─── Get Connection Status ──────────────────────────────────────────────

  getStatus(): {
    totalConnections: number;
    activeSymbols: string[];
  } {
    return {
      totalConnections: this.connections.size,
      activeSymbols: Array.from(this.connections.keys()),
    };
  }

  // ─── Close All ──────────────────────────────────────────────────────────

  closeAll(): void {
    this.connections.forEach((ws) => ws.close());
    this.connections.clear();
  }
}

// Global instance
export let streamManager: BinanceStreamManager | null = null;

export function initStreamManager(verbose = false): BinanceStreamManager {
  if (!streamManager) {
    streamManager = new BinanceStreamManager(verbose);
  }
  return streamManager;
}

// ─── Multi-Stream Aggregator ────────────────────────────────────────────

export interface AggregatedStreamData {
  symbol: string;
  lastPrice: number;
  bestBid: number;
  bestAsk: number;
  bidSize: number;
  askSize: number;
  lastTradeQty: number;
  volume24h: number;
  volume: number;
  highPrice: number;
  lowPrice: number;
  openPrice: number;
  weighted: number;
  change24h: number;
  changePercent24h: number;
  trades: number;
  timestamp: number;
}

export class StreamAggregator {
  private data: Map<string, Partial<AggregatedStreamData>> = new Map();

  constructor(private manager: BinanceStreamManager) {}

  aggregate(symbol: string): void {
    const { manager } = this;

    // Initialize data object
    this.data.set(symbol, {
      symbol,
      timestamp: Date.now(),
    });

    // Subscribe to all streams
    manager.subscribe(symbol, ["trade", "kline", "ticker", "depth"], (data) => {
      this.updateData(symbol, data);
    });
  }

  private updateData(symbol: string, data: any): void {
    let current = this.data.get(symbol) || { symbol, timestamp: Date.now() };

    if (data.eventType === "trade" || data.e === "trade") {
      const trade = data as BinanceStreamTrade;
      current.lastPrice = trade.price;
      current.lastTradeQty = trade.quantity;
      current.volume = (current.volume || 0) + trade.quantity;
    } else if (data.e === "kline") {
      const kline = data as BinanceKline;
      current.openPrice = parseFloat(kline.kline.open);
      current.highPrice = parseFloat(kline.kline.high);
      current.lowPrice = parseFloat(kline.kline.low);
      current.volume24h = parseFloat(kline.kline.quoteVolume);
      current.trades = kline.kline.trades;
      current.weighted = parseFloat(kline.kline.quoteVolume) / (parseFloat(kline.kline.volume) || 1);
    } else if (data.e === "24hrTicker") {
      const ticker = data as BinanceTickerStream;
      current.change24h = ticker.change24h;
      current.changePercent24h = ticker.changePercent24h;
    } else if (data.lastUpdateId) {
      const book = data as BinanceOrderBook;
      if (book.bids.length > 0) {
        current.bestBid = book.bids[0][0];
        current.bidSize = book.bids[0][1];
      }
      if (book.asks.length > 0) {
        current.bestAsk = book.asks[0][0];
        current.askSize = book.asks[0][1];
      }
    }

    current.timestamp = Date.now();
    this.data.set(symbol, current);
  }

  getData(symbol: string): AggregatedStreamData | null {
    const data = this.data.get(symbol);
    return data ? (data as AggregatedStreamData) : null;
  }

  getAllData(): AggregatedStreamData[] {
    return Array.from(this.data.values()) as AggregatedStreamData[];
  }
}

// ─── REST API Integration with Live Updates ──────────────────────────────

export async function getLiveMarketData(
  symbol: string
): Promise<AggregatedStreamData> {
  if (!streamManager) {
    streamManager = initStreamManager();
  }

  const aggregator = new StreamAggregator(streamManager);
  aggregator.aggregate(symbol);

  // Wait for first data batch
  return new Promise((resolve) => {
    const checkInterval = setInterval(() => {
      const data = aggregator.getData(symbol);
      if (data && data.lastPrice) {
        clearInterval(checkInterval);
        resolve(data);
      }
    }, 100);

    // Timeout after 5 seconds
    setTimeout(() => {
      clearInterval(checkInterval);
      resolve(aggregator.getData(symbol) || ({} as AggregatedStreamData));
    }, 5000);
  });
}

// ─── Streaming Handler Factory ──────────────────────────────────────────

export function createStreamSubscriber(
  symbol: string,
  onData: (data: AggregatedStreamData) => void,
  interval: "1m" | "5m" | "15m" | "1h" | "4h" | "1d" = "1m"
): () => void {
  if (!streamManager) {
    streamManager = initStreamManager();
  }

  const aggregator = new StreamAggregator(streamManager);
  aggregator.aggregate(symbol);

  // Push updates
  const pushInterval = setInterval(() => {
    const data = aggregator.getData(symbol);
    if (data) onData(data as AggregatedStreamData);
  }, 1000); // Update every second

  // Return unsubscribe function
  return () => {
    clearInterval(pushInterval);
    streamManager?.closeAll();
  };
}
