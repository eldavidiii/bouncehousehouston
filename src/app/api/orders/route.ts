import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateOrderNumber } from '@/lib/utils'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      name, email, phone, street, neighborhood, zipCode, reference,
      deliveryDate, deliveryTime, paymentMethod, notes, isPickup, items,
    } = body

    if (!name || !email || !phone || !items?.length) {
      return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 })
    }

    if (!isPickup && (!street || !neighborhood || !zipCode)) {
      return NextResponse.json({ error: 'La dirección es requerida para entrega a domicilio' }, { status: 400 })
    }

    // Find or create customer
    let customer = await prisma.customer.findUnique({ where: { email } })
    if (!customer) {
      customer = await prisma.customer.create({
        data: { name, email, phone },
      })
    }

    // Create address if delivery
    let address = null
    if (!isPickup) {
      address = await prisma.address.create({
        data: {
          customerId: customer.id,
          street,
          neighborhood,
          zipCode,
          reference: reference || null,
        },
      })
    }

    // Calculate totals
    const productIds = items.map((i: { productId: string }) => i.productId)
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    })

    const productMap = new Map(products.map((p) => [p.id, p]))
    let subtotal = 0
    const orderItems = items.map((item: { productId: string; quantity: number }) => {
      const product = productMap.get(item.productId)
      if (!product) throw new Error(`Producto no encontrado: ${item.productId}`)
      const itemSubtotal = product.price * item.quantity
      subtotal += itemSubtotal
      return {
        productId: item.productId,
        quantity: item.quantity,
        price: product.price,
        subtotal: itemSubtotal,
      }
    })

    const deliveryFee = isPickup ? 0 : 50
    const total = subtotal + deliveryFee

    // Create order
    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        customerId: customer.id,
        addressId: address?.id || null,
        status: 'pending',
        subtotal,
        deliveryFee,
        total,
        paymentMethod: paymentMethod || 'cash',
        deliveryDate: deliveryDate || null,
        deliveryTime: deliveryTime || null,
        isPickup: !!isPickup,
        notes: notes || null,
        items: { create: orderItems },
      },
      include: { items: true },
    })

    return NextResponse.json({ orderNumber: order.orderNumber, id: order.id })
  } catch (error) {
    console.error('Order creation error:', error)
    return NextResponse.json({ error: 'Error al crear el pedido' }, { status: 500 })
  }
}

export async function GET() {
  const orders = await prisma.order.findMany({
    include: {
      customer: true,
      address: true,
      items: { include: { product: true } },
    },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(orders)
}
