import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET() {
  const limits = await prisma.monthlyHourLimit.findMany({
    orderBy: [{ year: 'desc' }, { month: 'desc' }],
  })
  return NextResponse.json(limits)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { month, year, hourLimit } = body

  if (!month || !year || !hourLimit) {
    return NextResponse.json({ error: 'Mês, ano e limite são obrigatórios' }, { status: 400 })
  }

  try {
    const limit = await prisma.monthlyHourLimit.create({
      data: { month: parseInt(month), year: parseInt(year), hourLimit: parseFloat(hourLimit) },
    })
    await prisma.auditLog.create({
      data: { entityType: 'MonthlyHourLimit', entityId: limit.id, action: 'CREATE', description: `Limite de ${hourLimit}h definido para ${month}/${year}` },
    })
    return NextResponse.json(limit, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Já existe um limite para este mês/ano' }, { status: 409 })
  }
}
