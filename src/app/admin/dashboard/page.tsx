'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatPrice, ORDER_STATUSES } from '@/lib/utils'
import { Package, ShoppingBag, Users, DollarSign, Clock, LogOut, LayoutDashboard, Box, Truck } from 'lucide-react'

interface Stats {
  totalOrders: number
  totalProducts: number
  totalCustomers: number
  pendingOrders: number
  totalRevenue: number
  recentOrders: Array<{
    id: string
    orderNumber: string
    status: string
    total: number
    createdAt: string
    customer: { name: string }
  }>
}

export default function AdminDashboardPage() {
  const router = useRouter()
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/stats')
      .then((res) => {
        if (res.status === 401) {
          router.push('/admin/login')
          return null
        }
        return res.json()
      })
      .then((data) => {
        if (data) setStats(data)
      })
      .finally(() => setLoading(false))
  }, [router])

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' })
    router.push('/admin/login')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <p className="text-brown-light text-lg">Cargando...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-cream">
      {/* Admin Header */}
      <header className="bg-brown-dark text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-terracotta rounded-full flex items-center justify-center text-white font-bold font-display">
              M
            </div>
            <span className="font-display text-xl font-bold">Mamy Lau Admin</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-beige-dark hover:text-white text-sm">Ver Tienda</Link>
            <button onClick={handleLogout} className="flex items-center gap-1 text-beige-dark hover:text-white text-sm">
              <LogOut size={16} /> Salir
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Navigation */}
        <nav className="flex gap-4 mb-8 overflow-x-auto pb-2">
          <Link href="/admin/dashboard" className="flex items-center gap-2 px-4 py-2 bg-terracotta text-white rounded-full text-sm font-medium whitespace-nowrap">
            <LayoutDashboard size={16} /> Panel
          </Link>
          <Link href="/admin/pedidos" className="flex items-center gap-2 px-4 py-2 bg-white text-brown border-2 border-beige-dark rounded-full text-sm font-medium hover:border-mustard whitespace-nowrap">
            <Package size={16} /> Pedidos
          </Link>
          <Link href="/admin/productos" className="flex items-center gap-2 px-4 py-2 bg-white text-brown border-2 border-beige-dark rounded-full text-sm font-medium hover:border-mustard whitespace-nowrap">
            <Box size={16} /> Productos
          </Link>
          <Link href="/admin/zonas" className="flex items-center gap-2 px-4 py-2 bg-white text-brown border-2 border-beige-dark rounded-full text-sm font-medium hover:border-mustard whitespace-nowrap">
            <Truck size={16} /> Zonas
          </Link>
        </nav>

        {/* Stats Cards */}
        {stats && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="bg-white rounded-2xl border-2 border-beige-dark p-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-mustard/20 rounded-xl"><DollarSign className="text-mustard" size={24} /></div>
                  <div>
                    <p className="text-sm text-brown-light">Ventas Totales</p>
                    <p className="text-2xl font-bold text-brown-dark">{formatPrice(stats.totalRevenue)}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-2xl border-2 border-beige-dark p-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-terracotta/20 rounded-xl"><ShoppingBag className="text-terracotta" size={24} /></div>
                  <div>
                    <p className="text-sm text-brown-light">Pedidos</p>
                    <p className="text-2xl font-bold text-brown-dark">{stats.totalOrders}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-2xl border-2 border-beige-dark p-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-green-100 rounded-xl"><Package className="text-green-600" size={24} /></div>
                  <div>
                    <p className="text-sm text-brown-light">Productos</p>
                    <p className="text-2xl font-bold text-brown-dark">{stats.totalProducts}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-2xl border-2 border-beige-dark p-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-blue-100 rounded-xl"><Users className="text-blue-600" size={24} /></div>
                  <div>
                    <p className="text-sm text-brown-light">Clientes</p>
                    <p className="text-2xl font-bold text-brown-dark">{stats.totalCustomers}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Pending Orders Alert */}
            {stats.pendingOrders > 0 && (
              <div className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-4 mb-8 flex items-center gap-3">
                <Clock className="text-yellow-600" size={24} />
                <span className="text-yellow-800 font-medium">
                  Tienes {stats.pendingOrders} pedido(s) pendiente(s)
                </span>
                <Link href="/admin/pedidos" className="ml-auto text-sm bg-yellow-200 text-yellow-800 px-4 py-1 rounded-full font-medium hover:bg-yellow-300">
                  Ver pedidos
                </Link>
              </div>
            )}

            {/* Recent Orders */}
            <div className="bg-white rounded-2xl border-2 border-beige-dark p-6">
              <h2 className="font-display text-xl font-bold text-brown-dark mb-4">Pedidos Recientes</h2>
              {stats.recentOrders.length === 0 ? (
                <p className="text-brown-light text-center py-8">No hay pedidos aún</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-beige-dark">
                        <th className="text-left py-3 text-brown-light font-medium">Orden</th>
                        <th className="text-left py-3 text-brown-light font-medium">Cliente</th>
                        <th className="text-left py-3 text-brown-light font-medium">Estado</th>
                        <th className="text-right py-3 text-brown-light font-medium">Total</th>
                        <th className="text-right py-3 text-brown-light font-medium">Fecha</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentOrders.map((order) => (
                        <tr key={order.id} className="border-b border-beige-light">
                          <td className="py-3 font-mono font-bold text-brown-dark">{order.orderNumber}</td>
                          <td className="py-3 text-brown">{order.customer.name}</td>
                          <td className="py-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${ORDER_STATUSES[order.status]?.color || 'bg-gray-100'}`}>
                              {ORDER_STATUSES[order.status]?.label || order.status}
                            </span>
                          </td>
                          <td className="py-3 text-right font-medium text-brown-dark">{formatPrice(order.total)}</td>
                          <td className="py-3 text-right text-brown-light">
                            {new Date(order.createdAt).toLocaleDateString('es-MX')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
