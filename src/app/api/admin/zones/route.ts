import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAdmin } from '@/lib/auth'

export async function GET() {
  const admin = await getAdmin()
  if (!admin) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const zones = await prisma.deliveryZone.findMany({
    orderBy: { name: 'asc' },
  })
  return NextResponse.json(zones)
}
