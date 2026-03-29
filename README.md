# CRYPTX - AI-Powered Cryptocurrency Market Intelligence Platform

Real-time crypto market data with AI predictions, entry points, and intelligent analysis powered by Claude LLM and Machine Learning.

## Features

- 📊 **Real-time Market Data** - Live prices updated every second from Binance API
- 📈 **OHLC Charts** - Candlestick charts with 1min to 4h intervals
- 🎯 **Price Predictions** - AI-powered 24h price forecasts
- 💼 **Portfolio Tracking** - Monitor your crypto holdings
- 🔔 **Price Alerts** - Get notified on price movements
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile

## Tech Stack

- **Frontend:** React 18, Next.js 14, Tailwind CSS, Framer Motion
- **Data Source:** Binance API (free, 1200 req/min, no auth required)
- **Charts:** Lightweight Charts, Recharts
- **State Management:** Zustand
- **Styling:** Tailwind CSS, Radix UI

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## API Routes

- `/api/markets` - Top cryptocurrencies by volume
- `/api/global` - Global market statistics
- `/api/coin/[id]` - Individual coin details
- `/api/ohlc/[id]` - OHLC candlestick data

## Deploy to Vercel (Free)

### Step 1: Initialize Git & Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: CryptoVision AI"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/cryptovision-ai.git
git push -u origin main
```

### Step 2: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Sign up with GitHub (or existing account)
3. Click "Add New..." → "Project"
4. Select your repository
5. Click "Deploy"
6. Your site is live! Share the URL: `your-url.vercel.app`

### Step 3: Update Environment (Optional)

If you add environment variables later, add them in Vercel Dashboard → Settings → Environment Variables

## Supported Cryptocurrencies

Bitcoin, Ethereum, Solana, Cardano, Polkadot, Ripple, Litecoin, Dogecoin, BNB, Avalanche, Chainlink, Uniswap, Aave, Tron, Monero, Ethereum Classic, Cosmos, Filecoin, Hedera, NEAR Protocol, Aptos, and 20+ more.

## API Data Source

- **Primary:** Binance Spot API (free, no auth required, rate limit: 1200 req/min)
- **Fallback:** CoinGecko API (free tier, 10-50 calls/min)

## Performance

- **Data freshness:** 1 second updates
- **Load time:** < 1s (optimized with Next.js Image & Code Splitting)
- **Real-time indicators:** Flash animation on price changes
- **Caching:** 1s server-side cache for Binance data

## Features Coming Soon

- Email/SMS alerts
- Portfolio performance analytics
- Social sentiment analysis
- Trading signals
- Mobile app

## License

MIT

## Support

For issues or questions, create an issue in the repository.

---

**Deploy your own:** [Deploy to Vercel](https://vercel.com/new)
