import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Sectors
  const sectorNames = ['TI', 'Fiscal', 'Financeiro', 'RH', 'Produção', 'Qualidade', 'Compras', 'Logística']
  const sectors: any[] = []
  for (const name of sectorNames) {
    const s = await prisma.sector.upsert({ where: { name }, update: {}, create: { name } })
    sectors.push(s)
  }

  // Categories
  const categoryNames = [
    'Suporte técnico', 'Sistema', 'Infraestrutura', 'Relatório',
    'Acesso', 'Treinamento', 'Correção de erro', 'Melhoria',
  ]
  const categories: any[] = []
  for (const name of categoryNames) {
    const c = await prisma.category.upsert({ where: { name }, update: {}, create: { name } })
    categories.push(c)
  }

  // Technicians
  const technicians = [
    { name: 'Carlos Silva', email: 'carlos@moot.com.br', specialty: 'Suporte N2' },
    { name: 'Ana Ferreira', email: 'ana@moot.com.br', specialty: 'Infraestrutura' },
    { name: 'Roberto Santos', email: 'roberto@moot.com.br', specialty: 'Sistemas ERP' },
  ]
  const techs: any[] = []
  for (const t of technicians) {
    const existing = await prisma.mootTechnician.findFirst({ where: { name: t.name } })
    if (!existing) {
      const tech = await prisma.mootTechnician.create({ data: t })
      techs.push(tech)
    } else {
      techs.push(existing)
    }
  }

  // Monthly hour limits
  const now = new Date()
  for (let i = -2; i <= 2; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1)
    await prisma.monthlyHourLimit.upsert({
      where: { month_year: { month: d.getMonth() + 1, year: d.getFullYear() } },
      update: {},
      create: { month: d.getMonth() + 1, year: d.getFullYear(), hourLimit: 20 },
    })
  }

  // Sample tickets
  const statuses = ['ABERTO', 'EM_ANDAMENTO', 'AGUARDANDO_MOOT', 'CONCLUIDO', 'CONCLUIDO', 'CANCELADO']
  const priorities = ['BAIXA', 'MEDIA', 'ALTA', 'CRITICA', 'MEDIA', 'BAIXA']

  const ticketData = [
    { num: '2025-001', days: -45, estimated: 2, used: 2.5, statusIdx: 3, prioIdx: 1, sectorIdx: 0, catIdx: 0, techIdx: 0 },
    { num: '2025-002', days: -40, estimated: 4, used: 3, statusIdx: 3, prioIdx: 2, sectorIdx: 1, catIdx: 1, techIdx: 1 },
    { num: '2025-003', days: -35, estimated: 1, used: 1.5, statusIdx: 3, prioIdx: 3, sectorIdx: 2, catIdx: 6, techIdx: 0 },
    { num: '2025-004', days: -30, estimated: 3, used: 4, statusIdx: 3, prioIdx: 1, sectorIdx: 3, catIdx: 3, techIdx: 2 },
    { num: '2025-005', days: -28, estimated: 2, used: 2, statusIdx: 3, prioIdx: 0, sectorIdx: 4, catIdx: 5, techIdx: 1 },
    { num: '2025-006', days: -20, estimated: 5, used: 6, statusIdx: 3, prioIdx: 2, sectorIdx: 5, catIdx: 2, techIdx: 2 },
    { num: '2025-007', days: -15, estimated: 2, used: 2, statusIdx: 1, prioIdx: 1, sectorIdx: 6, catIdx: 4, techIdx: 0 },
    { num: '2025-008', days: -10, estimated: 3, used: 2.5, statusIdx: 0, prioIdx: 2, sectorIdx: 7, catIdx: 7, techIdx: 1 },
    { num: '2025-009', days: -7, estimated: 1, used: 1, statusIdx: 2, prioIdx: 3, sectorIdx: 0, catIdx: 1, techIdx: 2 },
    { num: '2025-010', days: -5, estimated: 4, used: 3, statusIdx: 0, prioIdx: 1, sectorIdx: 1, catIdx: 0, techIdx: 0 },
    { num: '2025-011', days: -3, estimated: 2, used: 2.5, statusIdx: 1, prioIdx: 2, sectorIdx: 2, catIdx: 3, techIdx: 1 },
    { num: '2025-012', days: -1, estimated: 1, used: 0.5, statusIdx: 0, prioIdx: 3, sectorIdx: 3, catIdx: 6, techIdx: 2 },
  ]

  for (const d of ticketData) {
    const existing = await prisma.mootTicket.findUnique({ where: { mootTicketNumber: d.num } })
    if (existing) continue

    const openedAt = new Date()
    openedAt.setDate(openedAt.getDate() + d.days)

    const status = statuses[d.statusIdx]
    const closedAt = status === 'CONCLUIDO' ? new Date(openedAt.getTime() + 2 * 24 * 60 * 60 * 1000) : null
    const billingDate = closedAt ? new Date(closedAt.getTime() + 5 * 24 * 60 * 60 * 1000) : null
    const refMonth = `${openedAt.getFullYear()}-${String(openedAt.getMonth() + 1).padStart(2, '0')}`

    await prisma.mootTicket.create({
      data: {
        mootTicketNumber: d.num,
        referenceMonth: refMonth,
        openedAt,
        closedAt,
        billingDate,
        internalRequester: ['João Pereira', 'Maria Costa', 'Pedro Alves', 'Lucia Ramos'][d.sectorIdx % 4],
        sectorId: sectors[d.sectorIdx].id,
        mootTechnicianId: techs[d.techIdx]?.id ?? null,
        categoryId: categories[d.catIdx]?.id ?? null,
        priority: priorities[d.prioIdx] as any,
        summary: `Chamado de ${['suporte', 'análise', 'configuração', 'treinamento'][d.catIdx % 4]} - ${sectors[d.sectorIdx].name}`,
        estimatedHours: d.estimated,
        usedHours: d.used,
        status: status as any,
        internalNotes: d.statusIdx === 3 ? 'Finalizado dentro do prazo esperado.' : null,
      },
    })
  }

  console.log('Seed completed!')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
