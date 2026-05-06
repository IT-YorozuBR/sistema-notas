import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

type Ctx = { params: Promise<{ id: string }> }

export async function PUT(req: NextRequest, { params }: Ctx) {
  const { id } = await params
  const body = await req.json()
  const { name, active } = body

  const sector = await prisma.sector.update({
    where: { id },
    data: { ...(name !== undefined && { name }), ...(active !== undefined && { active }) },
  })

  await prisma.auditLog.create({
    data: { entityType: 'Sector', entityId: id, action: 'UPDATE', description: `Setor "${sector.name}" atualizado` },
  })

  return NextResponse.json(sector)
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const { id } = await params

  const hasTickets = await prisma.mootTicket.count({ where: { sectorId: id } })
  if (hasTickets > 0) {
    return NextResponse.json(
      { error: 'Setor possui chamados vinculados e não pode ser excluído' },
      { status: 409 }
    )
  }

  const sector = await prisma.sector.delete({ where: { id } })
  await prisma.auditLog.create({
    data: { entityType: 'Sector', entityId: id, action: 'DELETE', description: `Setor "${sector.name}" excluído` },
  })

  return NextResponse.json({ ok: true })
}
