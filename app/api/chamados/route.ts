import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { Prisma } from '@prisma/client'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const ticketNumber = searchParams.get('ticketNumber')
  const referenceMonth = searchParams.get('referenceMonth')
  const status = searchParams.get('status')
  const sectorId = searchParams.get('sectorId')
  const technicianId = searchParams.get('technicianId')
  const categoryId = searchParams.get('categoryId')
  const priority = searchParams.get('priority')
  const dateFrom = searchParams.get('dateFrom')
  const dateTo = searchParams.get('dateTo')
  const hasAdditionalCost = searchParams.get('hasAdditionalCost')

  const where: Prisma.MootTicketWhereInput = {}

  if (ticketNumber) where.mootTicketNumber = { contains: ticketNumber, mode: 'insensitive' }
  if (referenceMonth) where.referenceMonth = referenceMonth
  if (status) where.status = status as any
  if (sectorId) where.sectorId = sectorId
  if (technicianId) where.mootTechnicianId = technicianId
  if (categoryId) where.categoryId = categoryId
  if (priority) where.priority = priority as any

  if (dateFrom || dateTo) {
    where.openedAt = {}
    if (dateFrom) where.openedAt.gte = new Date(dateFrom)
    if (dateTo) where.openedAt.lte = new Date(dateTo + 'T23:59:59')
  }

  const tickets = await prisma.mootTicket.findMany({
    where,
    include: {
      sector: true,
      mootTechnician: true,
      category: true,
    },
    orderBy: { createdAt: 'desc' },
  })

  // Calculate additional cost per ticket based on monthly usage
  const withCost = await addCostInfo(tickets)

  const filtered =
    hasAdditionalCost === 'true'
      ? withCost.filter((t) => t.additionalCost > 0)
      : hasAdditionalCost === 'false'
      ? withCost.filter((t) => t.additionalCost === 0)
      : withCost

  return NextResponse.json(filtered)
}

export async function POST(req: NextRequest) {
  const body = await req.json()

  const required = ['mootTicketNumber', 'openedAt', 'internalRequester', 'sectorId', 'priority', 'summary', 'status']
  for (const field of required) {
    if (!body[field]) {
      return NextResponse.json({ error: `Campo ${field} é obrigatório` }, { status: 400 })
    }
  }

  const referenceMonth = body.referenceMonth || deriveReferenceMonth(body.billingDate || body.openedAt)

  try {
    const ticket = await prisma.mootTicket.create({
      data: {
        mootTicketNumber: body.mootTicketNumber,
        referenceMonth,
        openedAt: new Date(body.openedAt),
        closedAt: body.closedAt ? new Date(body.closedAt) : null,
        billingDate: body.billingDate ? new Date(body.billingDate) : null,
        internalRequester: body.internalRequester,
        sectorId: body.sectorId,
        mootTechnicianId: body.mootTechnicianId || null,
        categoryId: body.categoryId || null,
        priority: body.priority,
        summary: body.summary,
        estimatedHours: parseFloat(body.estimatedHours) || 0,
        usedHours: parseFloat(body.usedHours) || 0,
        status: body.status,
        internalNotes: body.internalNotes || null,
      },
      include: { sector: true, mootTechnician: true, category: true },
    })

    await prisma.auditLog.create({
      data: {
        entityType: 'MootTicket',
        entityId: ticket.id,
        action: 'CREATE',
        description: `Chamado #${ticket.mootTicketNumber} criado`,
      },
    })

    return NextResponse.json(ticket, { status: 201 })
  } catch (e: any) {
    if (e.code === 'P2002') {
      return NextResponse.json({ error: 'Número de chamado já cadastrado' }, { status: 409 })
    }
    throw e
  }
}

function deriveReferenceMonth(dateStr: string): string {
  const d = new Date(dateStr)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

async function addCostInfo(tickets: any[]) {
  const months = [...new Set(tickets.map((t) => t.referenceMonth))]

  const monthlyUsage: Record<string, number> = {}
  const monthlyLimits: Record<string, number> = {}

  for (const month of months) {
    const [year, m] = month.split('-').map(Number)
    const allInMonth = await prisma.mootTicket.aggregate({
      where: { referenceMonth: month },
      _sum: { usedHours: true },
    })

    const limitRecord = await prisma.monthlyHourLimit.findUnique({
      where: { month_year: { month: m, year } },
    })

    monthlyUsage[month] = allInMonth._sum.usedHours || 0
    monthlyLimits[month] = limitRecord?.hourLimit ?? 20
  }

  let runningHours: Record<string, number> = {}

  // Sort by openedAt to accumulate hours in order
  const sorted = [...tickets].sort(
    (a, b) => new Date(a.openedAt).getTime() - new Date(b.openedAt).getTime()
  )

  const costMap: Record<string, number> = {}

  for (const t of sorted) {
    const m = t.referenceMonth
    const limit = monthlyLimits[m] ?? 20
    const before = runningHours[m] ?? 0
    const after = before + t.usedHours
    runningHours[m] = after

    const excess = Math.max(0, after - limit) - Math.max(0, before - limit)
    costMap[t.id] = excess
  }

  return tickets.map((t) => ({
    ...t,
    additionalCost: parseFloat((costMap[t.id] ?? 0).toFixed(2)),
    hourDiff: parseFloat((t.usedHours - t.estimatedHours).toFixed(2)),
  }))
}
