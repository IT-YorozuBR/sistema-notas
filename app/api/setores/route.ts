import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiError } from '@/lib/api-error'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET() {
  try {
    const sectors = await prisma.sector.findMany({ orderBy: { name: 'asc' } })
    return NextResponse.json(sectors)
  } catch (err) {
    return apiError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name } = body
    if (!name) return NextResponse.json({ error: 'Nome é obrigatório' }, { status: 400 })

    const sector = await prisma.sector.create({ data: { name } })
    await prisma.auditLog.create({
      data: { entityType: 'Sector', entityId: sector.id, action: 'CREATE', description: `Setor "${name}" criado` },
    })
    return NextResponse.json(sector, { status: 201 })
  } catch (err: any) {
    if (err?.code === 'P2002') return NextResponse.json({ error: 'Setor já existe' }, { status: 409 })
    return apiError(err)
  }
}
