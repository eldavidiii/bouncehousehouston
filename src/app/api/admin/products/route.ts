import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAdmin } from '@/lib/auth'
import { slugify } from '@/lib/utils'

export async function GET() {
  const admin = await getAdmin()
  if (!admin) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(products)
}

export async function POST(req: NextRequest) {
  const admin = await getAdmin()
  if (!admin) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const body = await req.json()
  const { name, description, price, categoryId, image, featured, active } = body

  const product = await prisma.product.create({
    data: {
      name,
      slug: slugify(name),
      description,
      price: parseFloat(price),
      categoryId,
      image: image || null,
      featured: !!featured,
      active: active !== false,
    },
  })
  return NextResponse.json(product)
}

export async function PUT(req: NextRequest) {
  const admin = await getAdmin()
  if (!admin) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const body = await req.json()
  const { id, name, description, price, categoryId, image, featured, active } = body

  const product = await prisma.product.update({
    where: { id },
    data: {
      name,
      slug: slugify(name),
      description,
      price: parseFloat(price),
      categoryId,
      image: image || null,
      featured: !!featured,
      active: active !== false,
    },
  })
  return NextResponse.json(product)
}

export async function DELETE(req: NextRequest) {
  const admin = await getAdmin()
  if (!admin) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { id } = await req.json()
  await prisma.product.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
