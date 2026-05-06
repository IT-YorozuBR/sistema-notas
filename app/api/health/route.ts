import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET() {
  const checks: Record<string, any> = {
    timestamp: new Date().toISOString(),
    nodeVersion: process.version,
    env: {
      DATABASE_URL: process.env.DATABASE_URL ? `set (${process.env.DATABASE_URL.split('@')[1]?.split('/')[0] ?? 'hidden'})` : 'NOT SET',
      NODE_ENV: process.env.NODE_ENV,
    },
  }

  try {
    await prisma.$queryRaw`SELECT 1`
    checks.database = 'connected'
    return NextResponse.json({ status: 'ok', ...checks })
  } catch (err: any) {
    checks.database = 'error'
    checks.dbError = err?.message ?? String(err)
    return NextResponse.json({ status: 'error', ...checks }, { status: 500 })
  }
}
