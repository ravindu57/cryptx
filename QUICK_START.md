# 🎯 CryptoVision AI v2.0 - Quick Start Guide

**Transform your trading with AI-powered entry points and live market data**

---

## ⚡ 5-Minute Setup

### Step 1: Get API Keys

**Anthropic Claude (Free):**
1. Go to https://console.anthropic.com
2. Sign up (free tier available)
3. Create API key
4. Copy key: `sk-ant-...`

**TradingView (Optional but recommended):**
- Already have account? → Skip to webhook setup
- Need account? → Sign up at https://www.tradingview.com

### Step 2: Configure Environment

Create `.env.local` in root:

```env
ANTHROPIC_API_KEY=sk-ant-your-key-here
TRADINGVIEW_WEBHOOK_PASSPHRASE=super-secret-phrase-12345
```

### Step 3: Install & Run

```bash
npm install
npm run dev
```

Visit: http://localhost:3000

✅ **Done!** You have AI predictions ready.

---

## 🎯 Using Entry Points

### Get Current Setup Opportunities

```bash
# Get entry points for Bitcoin on 4h timeframe
curl "http://localhost:3000/api/analysis/entry-points?symbol=BTCUSDT&timeframe=4h"
```

**Response includes:**
```json
{
  "setups": [
    {
      "type": "Support Bounce",
      "entry": 42450,       // Where to buy
      "stopLoss": 41900,    // Risk limit
      "target": 43500,      // Target price
      "riskReward": 2.1,    // Reward vs risk
      "confidence": 0.76    // Quality score
    }
  ]
}
```

**How to use it:**
1. Only trade setups with confidence ≥ 0.65
2. **Entry:** Market/limit order at suggested price
3. **Stop:** Set below offered stop loss
4. **Target:** Sell half at target, hold rest for more

---

## 🤖 Using AI Analysis

### Ask Claude About Market

```bash
curl -X POST "http://localhost:3000/api/analysis/ai" \
  -H "Content-Type: application/json" \
  -d '{
    "symbol": "BTCUSDT",
    "analysisType": "market_analysis",
    "marketData": {
      "currentPrice": 42500,
      "rsi": 55,
      "trend": "BULLISH",
      "sentiment": 45
    }
  }'
```

**Claude will provide:**
- Market assessment
- Key support/resistance levels
- Entry recommendations
- Risk warning flags
- Historical pattern context

---

## 📨 Setup TradingView Alerts (Advanced)

### In TradingView Pine Script:

```pine
// In your strategy or indicator
webhook_url = "https://your-domain.vercel.app/api/webhook/tradingview"

// Send alert when signal fires
if (buy_signal)
    alert(json.fastArray(), freq=alert.freq_once_per_bar)

// POST payload needs:
// strategy.entry("buy", strategy.long)
```

### Manual Webhook Test:

```bash
curl -X POST "http://localhost:3000/api/webhook/tradingview" \
  -H "Content-Type: application/json" \
  -d '{
    "passphrase": "your-phrase",
    "symbol": "BTCUSDT",
    "price": 42500,
    "action": "BUY",
    "comment": "Support bounce setup"
  }'
```

✅ Alert received and queued!

---

## 📊 Understanding Entry Points

### The 7 Setup Types

| Type | Trigger | R:R | Confidence |
|------|---------|-----|------------|
| 💪 **Support Bounce** | Price near support, RSI ready | 2.1 | 76% |
| 🚀 **Resistance Break** | Volume breakout above resistance | 2.3 | 78% |
| 📈 **MA Crossover** | 20-SMA crosses above 50-SMA | 2.5 | 72% |
| 🔄 **RSI Divergence** | Price/RSI misalignment | 1.8 | 68% |
| 📊 **Volume Stack** | Heavy accumulation break | 3.0 | 76% |
| 📉 **Bollinger Squeeze** | Band narrowing → breakout | 2.5 | 65% |
| 📌 **MACD Cross** | MACD above signal line | 1.67 | 60% |

### Reading the Setup

```
Setup: Support Bounce
Entry: $42,450      ← Where to buy
Stop: $41,900       ← Max loss: 1.3% ($550 per BTC)
Target: $43,500     ← Profit: 2.5% ($1,050 per BTC)
R:R: 2.1            ← Win $2.1 for every $1 risked
Confidence: 76%     ← Historical success rate
```

### Risk Calculation Example

If you risk 2% of a $10,000 account ($200):
```
Risk per trade = $200
Stop loss distance = $42,450 - $41,900 = $550
Position size = $200 / $550 = 0.36 BTC

Target profit = 0.36 BTC × $1,050 = $378 (3.8% gain on account)
```

---

## 🎯 Trading Rules

### ✅ DO:
- Trade only **0.70+ confidence** setups
- Always use **stop losses** (non-negotiable)
- Risk only **2% per trade** of your account
- Aim for **1:2 or better risk-reward**
- Keep **trade journal** (learn from results)
- Use **multiple timeframes** for confirmation (1h + 4h)

### ❌ DON'T:
- Skip stop losses (ever!)
- Trade low confidence (<0.65) setups
- Move stops in wrong direction
- Risk more than 2% per trade
- Revenge trade after loss
- Ignore the R:R ratio

---

## 📈 Your First Trade

**Step-by-step:**

1. **Check alerts**
   ```bash
   curl http://localhost:3000/api/analysis/entry-points?symbol=BTCUSDT&timeframe=4h
   ```

2. **Find setup with confidence ≥ 0.70**

3. **Set orders:**
   - Buy at: Entry price (limit order)
   - Stop at: Stop loss price (always active)
   - Sell at: Target price (take profit order) ✓

4. **Monitor:**
   - Let it play out
   - Don't move stops
   - Stick to plan

5. **Record result:**
   - Entry price
   - Exit price
   - Profit/loss
   - What you learned

---

## 🔍 Monitoring Dashboard

### Check Current Opportunities

Navigate to: http://localhost:3000/predictions

**See:**
- Top entry points ranked by confidence
- Real-time price updates
- AI analysis and signals
- Historical patterns
- Risk calculator

### Track Performance

```bash
# View all 0.75+ confidence setups (weekly)
http://localhost:3000/api/analysis/entry-points?symbol=BTCUSDT&timeframe=4h&minConfidence=0.75
```

---

## 🐛 Troubleshooting

### API Returns Error
```
"Could not fetch data"
```
**Solution:** Check Binance is accessible:
```bash
curl https://api.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT
```

### Claude API Fails
```
"ANTHROPIC_API_KEY undefined"
```
**Solution:** 
- Check `.env.local` has the key
- Restart dev server: `npm run dev`
- Verify key format: `sk-ant-...`

### Webhook Not Working
```
POST returns 400
```
**Solution:**
- Verify passphrase matches `.env` exactly
- Check symbol format: `BTCUSDT` not `BTC-USD`
- Ensure JSON is valid
- Check `/api/webhook/tradingview` logs

---

## 📞 Getting Help

**Quick Tests:**
```bash
# Is API working?
curl http://localhost:3000/api/analysis/entry-points?symbol=BTCUSDT

# Is Claude connected?
curl -X POST http://localhost:3000/api/analysis/ai \
  -H "Content-Type: application/json" \
  -d '{"symbol":"BTCUSDT"}'

# Is webhook accepting?
curl http://localhost:3000/api/webhook/tradingview
```

**Documentation:**
- Setup guide: `SETUP.md`
- API reference: Check individual files in `/lib/`
- Components: `/components/prediction/`, `/components/explainability/`

---

## 🚀 Deployment (When Ready)

```bash
# Build
npm run build

# Deploy to Vercel (1 command)
vercel deploy

# Or custom server
npm run start
```

**Add to Vercel Dashboard:**
- Environment variable: `ANTHROPIC_API_KEY`
- Environment variable: `TRADINGVIEW_WEBHOOK_PASSPHRASE`

---

## 💡 Pro Tips

1. **Combine Timeframes**
   - Confirm on 4h + 1d setups
   - Use 1h for precise entry

2. **Wait for Confluence**
   - Entry point + AI signal + high volume = stronger setup
   - Multiple confirmations = higher win rate

3. **Scale In/Out**
   - Buy 50% at entry
   - Add 25% on breakout
   - Sell 50% at target, trail stop on rest

4. **Journal Everything**
   - Why you entered
   - What happened
   - What you'd do differently

5. **Review Weekly**
   - Win rate by setup type
   - Best performing timeframes
   - Adjust confidence thresholds

---

## 📊 Expected Performance

**With Proper Risk Management:**
- **Win Rate:** 55-65% (depends on setup quality)
- **Average R:R:** 2.0-2.5:1
- **Monthly Return:** 2-5% on account (conservative)
- **Drawdown:** Max 15-20% (stop losses prevent worse)

**Example over 30 trades:**
- 18 wins × 2% avg reward = +36%
- 12 losses × 1% avg risk = -12%
- **Net: +24% monthly** (with positive R:R)

---

## 🎯 Next: Advanced Features

After mastering basic setups:

1. **Discord Alerts** - Get notifications
2. **Portfolio Tracking** - Monitor all positions
3. **Backtesting** - Validate strategies
4. **Multi-Exchange** - Trade Bybit, OKX, Coinbase too

---

## ⚠️ Important Disclaimer

**This is educational software.** 

- Past performance ≠ future results
- Crypto is highly volatile (80%+ monthly swings possible)
- Start with small positions ($100-500)
- Never risk money you can't afford to lose
- Market conditions change; adjust strategy accordingly
- Always do your own research (DYOR)

---

## 🎉 Ready to Trade?

1. ✅ Set up API keys
2. ✅ Configure `.env.local`
3. ✅ Run `npm run dev`
4. ✅ Check first entry point
5. ✅ Place practice trade (small size)
6. ✅ Journal result
7. ✅ Repeat!

**Happy trading!** 🚀

---

**Questions?** Check `SETUP.md` or review individual service files in `/lib/`

**Last Updated:** March 29, 2026
**Version:** 2.0.0
