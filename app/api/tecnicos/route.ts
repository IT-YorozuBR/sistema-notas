import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET() {
  const technicians = await prisma.mootTechnician.findMany({ orderBy: { name: 'asc' } })
  return NextResponse.json(technicians)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { name, email, phone, specialty } = body
  if (!name) return NextResponse.json({ error: 'Nome é obrigatório' }, { status: 400 })

  const tech = await prisma.mootTechnician.create({
    data: { name, email: email || null, phone: phone || null, specialty: specialty || null },
  })

  await prisma.auditLog.create({
    data: { entityType: 'MootTechnician', entityId: tech.id, action: 'CREATE', description: `Técnico "${name}" criado` },
  })

  return NextResponse.json(tech, { status: 201 })
}
