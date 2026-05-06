import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiError } from '@/lib/api-error'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET() {
  try {
    const technicians = await prisma.mootTechnician.findMany({ orderBy: { name: 'asc' } })
    return NextResponse.json(technicians)
  } catch (err) {
    return apiError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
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
  } catch (err) {
    return apiError(err)
  }
}
