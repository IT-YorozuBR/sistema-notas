import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiError } from '@/lib/api-error'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET() {
  try {
    const now = new Date()
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

    const monthTickets = await prisma.mootTicket.findMany({
      where: { referenceMonth: currentMonth },
      include: { sector: true, mootTechnician: true, category: true },
    })

    const allTickets = await prisma.mootTicket.findMany({
      include: { sector: true, mootTechnician: true, category: true },
      orderBy: { openedAt: 'asc' },
    })

    const limitRecord = await prisma.monthlyHourLimit.findUnique({
      where: { month_year: { month: now.getMonth() + 1, year: now.getFullYear() } },
    })
    const hourLimit = limitRecord?.hourLimit ?? 20

    const totalMonth = monthTickets.length
    const open = monthTickets.filter((t) => t.status === 'ABERTO').length
    const inProgress = monthTickets.filter((t) => t.status === 'EM_ANDAMENTO').length
    const done = monthTickets.filter((t) => t.status === 'CONCLUIDO').length
    const critical = monthTickets.filter((t) => t.priority === 'CRITICA').length
    const usedHoursMonth = monthTickets.reduce((s, t) => s + t.usedHours, 0)
    const balance = hourLimit - usedHoursMonth
    const exceeded = Math.max(0, usedHoursMonth - hourLimit)

    const closed = allTickets.filter((t) => t.closedAt && t.status === 'CONCLUIDO')
    const avgCloseMs =
      closed.length > 0
        ? closed.reduce((s, t) => s + (t.closedAt!.getTime() - t.openedAt.getTime()), 0) / closed.length
        : 0
    const avgCloseDays = Math.round(avgCloseMs / (1000 * 60 * 60 * 24))

    const last6 = getLast6Months()
    const monthlyTrend = await Promise.all(
      last6.map(async (m) => {
        const tickets = await prisma.mootTicket.findMany({ where: { referenceMonth: m.key } })
        const usedH = tickets.reduce((s, t) => s + t.usedHours, 0)
        const estimatedH = tickets.reduce((s, t) => s + t.estimatedHours, 0)
        const lim = await prisma.monthlyHourLimit.findUnique({
          where: { month_year: { month: m.month, year: m.year } },
        })
        return { month: m.label, tickets: tickets.length, hours: usedH, estimated: estimatedH, limit: lim?.hourLimit ?? 20 }
      })
    )

    const bySector: Record<string, number> = {}
    const byCategory: Record<string, number> = {}
    const byTechnician: Record<string, number> = {}
    const byPriority: Record<string, number> = { BAIXA: 0, MEDIA: 0, ALTA: 0, CRITICA: 0 }

    for (const t of allTickets) {
      bySector[t.sector.name] = (bySector[t.sector.name] || 0) + 1
      const cat = t.category?.name || 'Sem categoria'
      byCategory[cat] = (byCategory[cat] || 0) + 1
      const tech = t.mootTechnician?.name || 'Sem técnico'
      byTechnician[tech] = (byTechnician[tech] || 0) + 1
      byPriority[t.priority] = (byPriority[t.priority] || 0) + 1
    }

    return NextResponse.json({
      stats: {
        totalMonth, open, inProgress, done, critical,
        usedHoursMonth: parseFloat(usedHoursMonth.toFixed(2)),
        balance: parseFloat(balance.toFixed(2)),
        exceeded: parseFloat(exceeded.toFixed(2)),
        hourLimit, avgCloseDays,
        usagePercent: Math.round((usedHoursMonth / hourLimit) * 100),
      },
      charts: {
        monthlyTrend,
        bySector: Object.entries(bySector).map(([name, value]) => ({ name, value })),
        byCategory: Object.entries(byCategory).map(([name, value]) => ({ name, value })),
        byTechnician: Object.entries(byTechnician).map(([name, value]) => ({ name, value })),
        byPriority: Object.entries(byPriority).map(([name, value]) => ({ name, value })),
      },
    })
  } catch (err) {
    return apiError(err)
  }
}

function getLast6Months() {
  const now = new Date()
  const months = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    months.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }),
      month: d.getMonth() + 1,
      year: d.getFullYear(),
    })
  }
  return months
}
