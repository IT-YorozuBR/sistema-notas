import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

type Ctx = { params: Promise<{ id: string }> }

export async function PUT(req: NextRequest, { params }: Ctx) {
  const { id } = await params
  const body = await req.json()
  const { name, email, phone, specialty, active } = body

  const tech = await prisma.mootTechnician.update({
    where: { id },
    data: {
      ...(name !== undefined && { name }),
      ...(email !== undefined && { email }),
      ...(phone !== undefined && { phone }),
      ...(specialty !== undefined && { specialty }),
      ...(active !== undefined && { active }),
    },
  })

  await prisma.auditLog.create({
    data: { entityType: 'MootTechnician', entityId: id, action: 'UPDATE', description: `Técnico "${tech.name}" atualizado` },
  })

  return NextResponse.json(tech)
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const { id } = await params

  const hasTickets = await prisma.mootTicket.count({ where: { mootTechnicianId: id } })
  if (hasTickets > 0) {
    return NextResponse.json(
      { error: 'Técnico possui chamados vinculados e não pode ser excluído' },
      { status: 409 }
    )
  }

  const tech = await prisma.mootTechnician.delete({ where: { id } })
  await prisma.auditLog.create({
    data: { entityType: 'MootTechnician', entityId: id, action: 'DELETE', description: `Técnico "${tech.name}" excluído` },
  })

  return NextResponse.json({ ok: true })
}
