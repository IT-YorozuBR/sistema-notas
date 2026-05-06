import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET() {
  const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } })
  return NextResponse.json(categories)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { name } = body
  if (!name) return NextResponse.json({ error: 'Nome é obrigatório' }, { status: 400 })

  try {
    const category = await prisma.category.create({ data: { name } })
    await prisma.auditLog.create({
      data: { entityType: 'Category', entityId: category.id, action: 'CREATE', description: `Categoria "${name}" criada` },
    })
    return NextResponse.json(category, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Categoria já existe' }, { status: 409 })
  }
}
