'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatPrice, ORDER_STATUSES } from '@/lib/utils'
import { Package, LayoutDashboard, Box, Truck, LogOut, ChevronDown } from 'lucide-react'
import toast from 'react-hot-toast'

interface Order {
  id: string
  orderNumber: string
  status: string
  subtotal: number
  deliveryFee: number
  total: number
  paymentMethod: string
  deliveryDate: string | null
  deliveryTime: string | null
  isPickup: boolean
  notes: string | null
  createdAt: string
  customer: { name: string; email: string; phone: string }
  address: { street: string; neighborhood: string; zipCode: string; reference: string | null } | null
  items: Array<{ quantity: number; price: number; subtotal: number; product: { name: string } }>
}

export default function AdminPedidosPage() {
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/admin/orders')
      .then((res) => {
        if (res.status === 401) { router.push('/admin/login'); return null }
        return res.json()
      })
      .then((data) => { if (data) setOrders(data) })
      .finally(() => setLoading(false))
  }, [router])

  const updateStatus = async (id: string, status: string) => {
    const res = await fetch('/api/admin/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    })
    if (res.ok) {
      setOrders(orders.map((o) => (o.id === id ? { ...o, status } : o)))
      toast.success('Estado actualizado')
    }
  }

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' })
    router.push('/admin/login')
  }

  if (loading) return <div className="min-h-screen bg-cream flex items-center justify-center"><p>Cargando...</p></div>

  return (
    <div className="min-h-screen bg-cream">
      <header className="bg-brown-dark text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-terracotta rounded-full flex items-center justify-center text-white font-bold font-display">M</div>
            <span className="font-display text-xl font-bold">Mamy Lau Admin</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-beige-dark hover:text-white text-sm">Ver Tienda</Link>
            <button onClick={handleLogout} className="flex items-center gap-1 text-beige-dark hover:text-white text-sm"><LogOut size={16} /> Salir</button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <nav className="flex gap-4 mb-8 overflow-x-auto pb-2">
          <Link href="/admin/dashboard" className="flex items-center gap-2 px-4 py-2 bg-white text-brown border-2 border-beige-dark rounded-full text-sm font-medium hover:border-mustard whitespace-nowrap"><LayoutDashboard size={16} /> Panel</Link>
          <Link href="/admin/pedidos" className="flex items-center gap-2 px-4 py-2 bg-terracotta text-white rounded-full text-sm font-medium whitespace-nowrap"><Package size={16} /> Pedidos</Link>
          <Link href="/admin/productos" className="flex items-center gap-2 px-4 py-2 bg-white text-brown border-2 border-beige-dark rounded-full text-sm font-medium hover:border-mustard whitespace-nowrap"><Box size={16} /> Productos</Link>
          <Link href="/admin/zonas" className="flex items-center gap-2 px-4 py-2 bg-white text-brown border-2 border-beige-dark rounded-full text-sm font-medium hover:border-mustard whitespace-nowrap"><Truck size={16} /> Zonas</Link>
        </nav>

        <h1 className="text-2xl font-display font-bold text-brown-dark mb-6">Gestión de Pedidos</h1>

        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 border-beige-dark p-12 text-center">
            <p className="text-brown-light">No hay pedidos registrados</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl border-2 border-beige-dark overflow-hidden">
                <div
                  className="p-4 flex items-center gap-4 cursor-pointer hover:bg-beige-light"
                  onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
                >
                  <span className="font-mono font-bold text-brown-dark">{order.orderNumber}</span>
                  <span className="text-sm text-brown-light">{order.customer.name}</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${ORDER_STATUSES[order.status]?.color || 'bg-gray-100'}`}>
                    {ORDER_STATUSES[order.status]?.label || order.status}
                  </span>
                  <span className="ml-auto font-bold text-terracotta">{formatPrice(order.total)}</span>
                  <span className="text-sm text-brown-light">{new Date(order.createdAt).toLocaleDateString('es-MX')}</span>
                  <ChevronDown size={18} className={`text-brown-light transition-transform ${expandedId === order.id ? 'rotate-180' : ''}`} />
                </div>

                {expandedId === order.id && (
                  <div className="px-4 pb-4 border-t border-beige-dark pt-4">
                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <h3 className="font-bold text-brown-dark mb-2">Cliente</h3>
                        <p className="text-sm text-brown-light">{order.customer.name}</p>
                        <p className="text-sm text-brown-light">{order.customer.email}</p>
                        <p className="text-sm text-brown-light">{order.customer.phone}</p>
                      </div>
                      <div>
                        <h3 className="font-bold text-brown-dark mb-2">
                          {order.isPickup ? 'Recoger en Tienda' : 'Dirección de Entrega'}
                        </h3>
                        {order.address ? (
                          <>
                            <p className="text-sm text-brown-light">{order.address.street}</p>
                            <p className="text-sm text-brown-light">{order.address.neighborhood}, CP {order.address.zipCode}</p>
                            {order.address.reference && <p className="text-sm text-brown-light italic">Ref: {order.address.reference}</p>}
                          </>
                        ) : (
                          <p className="text-sm text-brown-light">Recoger en tienda</p>
                        )}
                        {order.deliveryDate && <p className="text-sm text-brown-light mt-1">Fecha: {order.deliveryDate}</p>}
                        {order.deliveryTime && <p className="text-sm text-brown-light">Horario: {order.deliveryTime}</p>}
                      </div>
                      <div>
                        <h3 className="font-bold text-brown-dark mb-2">Actualizar Estado</h3>
                        <select
                          value={order.status}
                          onChange={(e) => updateStatus(order.id, e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border-2 border-beige-dark focus:border-mustard focus:outline-none text-sm"
                        >
                          {Object.entries(ORDER_STATUSES).map(([key, val]) => (
                            <option key={key} value={key}>{val.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="mt-4">
                      <h3 className="font-bold text-brown-dark mb-2">Productos</h3>
                      <div className="bg-beige-light rounded-xl p-3">
                        {order.items.map((item, i) => (
                          <div key={i} className="flex justify-between text-sm py-1">
                            <span>{item.product.name} x{item.quantity}</span>
                            <span className="font-medium">{formatPrice(item.subtotal)}</span>
                          </div>
                        ))}
                        <hr className="my-2 border-beige-dark" />
                        <div className="flex justify-between text-sm"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
                        <div className="flex justify-between text-sm"><span>Envío</span><span>{formatPrice(order.deliveryFee)}</span></div>
                        <div className="flex justify-between font-bold mt-1"><span>Total</span><span className="text-terracotta">{formatPrice(order.total)}</span></div>
                      </div>
                    </div>

                    {order.notes && (
                      <div className="mt-4 p-3 bg-yellow-50 rounded-xl">
                        <h3 className="font-bold text-brown-dark text-sm">Notas:</h3>
                        <p className="text-sm text-brown-light">{order.notes}</p>
                      </div>
                    )}

                    <div className="mt-3 text-sm text-brown-light">
                      Pago: {order.paymentMethod === 'cash' ? 'Efectivo' : 'Transferencia'}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
