'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatPrice } from '@/lib/utils'
import { Package, LayoutDashboard, Box, Truck, LogOut } from 'lucide-react'

interface Zone {
  id: string
  name: string
  zipCodes: string
  fee: number
  active: boolean
  minOrder: number
}

export default function AdminZonasPage() {
  const router = useRouter()
  const [zones, setZones] = useState<Zone[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/zones')
      .then(r => { if (r.status === 401) { router.push('/admin/login'); return null } return r.json() })
      .then(data => { if (data) setZones(data) })
      .finally(() => setLoading(false))
  }, [router])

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
          <Link href="/admin/pedidos" className="flex items-center gap-2 px-4 py-2 bg-white text-brown border-2 border-beige-dark rounded-full text-sm font-medium hover:border-mustard whitespace-nowrap"><Package size={16} /> Pedidos</Link>
          <Link href="/admin/productos" className="flex items-center gap-2 px-4 py-2 bg-white text-brown border-2 border-beige-dark rounded-full text-sm font-medium hover:border-mustard whitespace-nowrap"><Box size={16} /> Productos</Link>
          <Link href="/admin/zonas" className="flex items-center gap-2 px-4 py-2 bg-terracotta text-white rounded-full text-sm font-medium whitespace-nowrap"><Truck size={16} /> Zonas</Link>
        </nav>

        <h1 className="text-2xl font-display font-bold text-brown-dark mb-6">Zonas de Entrega</h1>

        <div className="grid gap-4">
          {zones.map((zone) => (
            <div key={zone.id} className="bg-white rounded-2xl border-2 border-beige-dark p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-brown-dark">{zone.name}</h3>
                  <p className="text-sm text-brown-light mt-1">
                    Códigos Postales: {zone.zipCodes.split(',').join(', ')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-terracotta">{formatPrice(zone.fee)}</p>
                  <p className="text-xs text-brown-light">costo de envío</p>
                </div>
              </div>
              <div className="flex items-center gap-4 mt-3 text-sm">
                <span className={`px-2 py-1 rounded-full text-xs ${zone.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {zone.active ? 'Activa' : 'Inactiva'}
                </span>
                <span className="text-brown-light">Pedido mínimo: {formatPrice(zone.minOrder)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
