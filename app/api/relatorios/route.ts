import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const type = searchParams.get('type') || 'monthly'
  const yearParam = searchParams.get('year')
  const year = yearParam ? parseInt(yearParam) : new Date().getFullYear()

  const allTickets = await prisma.mootTicket.findMany({
    include: { sector: true, mootTechnician: true, category: true },
    orderBy: { openedAt: 'asc' },
  })

  if (type === 'monthly') {
    const grouped: Record<string, { month: string; tickets: number; hours: number; limit: number }> = {}

    for (const t of allTickets) {
      if (!grouped[t.referenceMonth]) {
        grouped[t.referenceMonth] = { month: t.referenceMonth, tickets: 0, hours: 0, limit: 20 }
      }
      grouped[t.referenceMonth].tickets++
      grouped[t.referenceMonth].hours += t.usedHours
    }

    // Add limits
    const limits = await prisma.monthlyHourLimit.findMany()
    for (const l of limits) {
      const key = `${l.year}-${String(l.month).padStart(2, '0')}`
      if (grouped[key]) grouped[key].limit = l.hourLimit
    }

    return NextResponse.json(Object.values(grouped).sort((a, b) => a.month.localeCompare(b.month)))
  }

  if (type === 'sector') {
    const grouped: Record<string, any> = {}
    for (const t of allTickets) {
      const key = t.sector.name
      if (!grouped[key]) grouped[key] = { name: key, tickets: 0, hours: 0 }
      grouped[key].tickets++
      grouped[key].hours += t.usedHours
    }
    return NextResponse.json(Object.values(grouped))
  }

  if (type === 'category') {
    const grouped: Record<string, any> = {}
    for (const t of allTickets) {
      const key = t.category?.name || 'Sem categoria'
      if (!grouped[key]) grouped[key] = { name: key, tickets: 0, hours: 0 }
      grouped[key].tickets++
      grouped[key].hours += t.usedHours
    }
    return NextResponse.json(Object.values(grouped))
  }

  if (type === 'technician') {
    const grouped: Record<string, any> = {}
    for (const t of allTickets) {
      const key = t.mootTechnician?.name || 'Sem técnico'
      if (!grouped[key]) grouped[key] = { name: key, tickets: 0, hours: 0 }
      grouped[key].tickets++
      grouped[key].hours += t.usedHours
    }
    return NextResponse.json(Object.values(grouped))
  }

  if (type === 'priority') {
    const grouped: Record<string, any> = {}
    for (const t of allTickets) {
      const key = t.priority
      if (!grouped[key]) grouped[key] = { name: key, tickets: 0, hours: 0 }
      grouped[key].tickets++
      grouped[key].hours += t.usedHours
    }
    return NextResponse.json(Object.values(grouped))
  }

  if (type === 'tickets') {
    return NextResponse.json(
      allTickets.map((t) => ({
        ...t,
        hourDiff: t.usedHours - t.estimatedHours,
        sectorName: t.sector.name,
        technicianName: t.mootTechnician?.name || '-',
        categoryName: t.category?.name || '-',
      }))
    )
  }

  return NextResponse.json([])
}
