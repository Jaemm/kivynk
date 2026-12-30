import { NextResponse } from 'next/server';
import { db } from '../../lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const checkedAt = new Date().toISOString();
  try {
    await db.query('SELECT 1');
    return NextResponse.json({
      status: 'ok',
      database: 'connected',
      adminApi: process.env.ADMIN_API_KEY ? 'configured' : 'missing',
      checkedAt,
    });
  } catch {
    return NextResponse.json({
      status: 'degraded',
      database: 'unavailable',
      adminApi: process.env.ADMIN_API_KEY ? 'configured' : 'missing',
      checkedAt,
    }, { status: 503 });
  }
}
