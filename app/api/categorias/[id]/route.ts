import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await req.json()
  const { name, active } = body

  const category = await prisma.category.update({
    where: { id },
    data: { ...(name !== undefined && { name }), ...(active !== undefined && { active }) },
  })

  await prisma.auditLog.create({
    data: { entityType: 'Category', entityId: id, action: 'UPDATE', description: `Categoria "${category.name}" atualizada` },
  })

  return NextResponse.json(category)
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const hasTickets = await prisma.mootTicket.count({ where: { categoryId: id } })
  if (hasTickets > 0) {
    return NextResponse.json(
      { error: 'Categoria possui chamados vinculados e não pode ser excluída' },
      { status: 409 }
    )
  }

  const category = await prisma.category.delete({ where: { id } })
  await prisma.auditLog.create({
    data: { entityType: 'Category', entityId: id, action: 'DELETE', description: `Categoria "${category.name}" excluída` },
  })

  return NextResponse.json({ ok: true })
}
