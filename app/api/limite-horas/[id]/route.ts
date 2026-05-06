import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

type Ctx = { params: Promise<{ id: string }> }

export async function PUT(req: NextRequest, { params }: Ctx) {
  const { id } = await params
  const body = await req.json()
  const { month, year, hourLimit } = body

  const limit = await prisma.monthlyHourLimit.update({
    where: { id },
    data: {
      ...(month !== undefined && { month: parseInt(month) }),
      ...(year !== undefined && { year: parseInt(year) }),
      ...(hourLimit !== undefined && { hourLimit: parseFloat(hourLimit) }),
    },
  })

  await prisma.auditLog.create({
    data: { entityType: 'MonthlyHourLimit', entityId: id, action: 'UPDATE', description: `Limite de ${limit.hourLimit}h atualizado para ${limit.month}/${limit.year}` },
  })

  return NextResponse.json(limit)
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const { id } = await params
  await prisma.monthlyHourLimit.delete({ where: { id } })
  await prisma.auditLog.create({
    data: { entityType: 'MonthlyHourLimit', entityId: id, action: 'DELETE', description: 'Limite mensal excluído' },
  })
  return NextResponse.json({ ok: true })
}
