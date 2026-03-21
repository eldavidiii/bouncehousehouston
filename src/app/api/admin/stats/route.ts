import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAdmin } from '@/lib/auth'

export async function GET() {
  const admin = await getAdmin()
  if (!admin) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const [totalOrders, totalProducts, totalCustomers, pendingOrders, recentOrders] = await Promise.all([
    prisma.order.count(),
    prisma.product.count({ where: { active: true } }),
    prisma.customer.count(),
    prisma.order.count({ where: { status: 'pending' } }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { customer: true },
    }),
  ])

  const totalRevenue = await prisma.order.aggregate({
    _sum: { total: true },
    where: { status: { not: 'cancelled' } },
  })

  return NextResponse.json({
    totalOrders,
    totalProducts,
    totalCustomers,
    pendingOrders,
    totalRevenue: totalRevenue._sum.total || 0,
    recentOrders,
  })
}
