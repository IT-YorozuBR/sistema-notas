import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET() {
  const sectors = await prisma.sector.findMany({ orderBy: { name: 'asc' } })
  return NextResponse.json(sectors)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { name } = body
  if (!name) return NextResponse.json({ error: 'Nome é obrigatório' }, { status: 400 })

  try {
    const sector = await prisma.sector.create({ data: { name } })
    await prisma.auditLog.create({
      data: { entityType: 'Sector', entityId: sector.id, action: 'CREATE', description: `Setor "${name}" criado` },
    })
    return NextResponse.json(sector, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Setor já existe' }, { status: 409 })
  }
}
