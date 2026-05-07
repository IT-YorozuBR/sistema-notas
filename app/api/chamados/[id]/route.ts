import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

type Ctx = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Ctx) {
  const { id } = await params
  const ticket = await prisma.mootTicket.findUnique({
    where: { id },
    include: { sector: true, mootTechnician: true, category: true },
  })
  if (!ticket) return NextResponse.json({ error: 'Chamado não encontrado' }, { status: 404 })
  return NextResponse.json(ticket)
}

export async function PUT(req: NextRequest, { params }: Ctx) {
  const { id } = await params
  const body = await req.json()

  const referenceMonth =
    body.referenceMonth ||
    (body.billingDate
      ? deriveReferenceMonth(body.billingDate)
      : body.openedAt
      ? deriveReferenceMonth(body.openedAt)
      : undefined)

  try {
    const ticket = await prisma.mootTicket.update({
      where: { id },
      data: {
        ...(body.mootTicketNumber !== undefined && { mootTicketNumber: body.mootTicketNumber }),
        ...(referenceMonth !== undefined && { referenceMonth }),
        ...(body.openedAt !== undefined && { openedAt: new Date(body.openedAt) }),
        ...(body.closedAt !== undefined && { closedAt: body.closedAt ? new Date(body.closedAt) : null }),
        ...(body.billingDate !== undefined && { billingDate: body.billingDate ? new Date(body.billingDate) : null }),
        ...(body.internalRequester !== undefined && { internalRequester: body.internalRequester }),
        ...(body.sectorId !== undefined && { sectorId: body.sectorId }),
        ...(body.mootTechnicianId !== undefined && { mootTechnicianId: body.mootTechnicianId || null }),
        ...(body.categoryId !== undefined && { categoryId: body.categoryId || null }),
        ...(body.priority !== undefined && { priority: body.priority }),
        ...(body.summary !== undefined && { summary: body.summary }),
        ...(body.estimatedHours !== undefined && { estimatedHours: body.estimatedHours !== '' ? parseFloat(body.estimatedHours) : 0 }),
        ...(body.usedHours !== undefined && { usedHours: body.usedHours !== '' ? parseFloat(body.usedHours) : 0 }),
        ...(body.status !== undefined && { status: body.status }),
        ...(body.internalNotes !== undefined && { internalNotes: body.internalNotes || null }),
      },
      include: { sector: true, mootTechnician: true, category: true },
    })

    await prisma.auditLog.create({
      data: {
        entityType: 'MootTicket',
        entityId: id,
        action: 'UPDATE',
        description: `Chamado #${ticket.mootTicketNumber} atualizado`,
      },
    })

    return NextResponse.json(ticket)
  } catch (e: any) {
    if (e.code === 'P2002') {
      return NextResponse.json({ error: 'Número de chamado já cadastrado' }, { status: 409 })
    }
    console.error('PUT /api/chamados/[id] error:', e)
    return NextResponse.json({ error: e?.message ?? 'Erro interno' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const { id } = await params
  const ticket = await prisma.mootTicket.delete({ where: { id } })
  await prisma.auditLog.create({
    data: {
      entityType: 'MootTicket',
      entityId: id,
      action: 'DELETE',
      description: `Chamado #${ticket.mootTicketNumber} excluído`,
    },
  })
  return NextResponse.json({ ok: true })
}

function deriveReferenceMonth(dateStr: string): string {
  const d = new Date(dateStr)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}
