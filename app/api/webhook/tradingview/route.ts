// API Route: TradingView Webhook Handler
// POST /api/webhook/tradingview

import { NextRequest, NextResponse } from 'next/server';
import { handleTVWebhook, processAlert, getAlertStats } from '@/lib/data/tradingview-webhook';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Handle TradingView webhook
    const result = handleTVWebhook({
      passphrase: body.passphrase,
      symbol: body.symbol,
      price: body.price,
      action: body.action,
      time: body.time,
      comment: body.comment,
    });

    if (!result.success) {
      return NextResponse.json(result, { status: 400 });
    }

    // Process the alert asynchronously
    if (body.symbol && body.action) {
      const alert = {
        symbol: body.symbol,
        price: body.price,
        action: body.action,
        comment: body.comment,
        time: Date.now(),
      };

      processAlert(alert).catch((err) => {
        console.error('[Webhook] Processing error:', err);
      });
    }

    // Return success
    return NextResponse.json({
      success: true,
      message: result.message,
      stats: getAlertStats(),
    });
  } catch (err) {
    console.error('[Webhook] Error:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    webhook: '/api/webhook/tradingview',
    method: 'POST',
    description: 'TradingView alert webhook receiver',
    required_fields: ['passphrase', 'symbol', 'price', 'action'],
    stats: getAlertStats(),
  });
}
