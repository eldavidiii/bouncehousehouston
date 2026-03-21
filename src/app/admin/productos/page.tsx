'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatPrice } from '@/lib/utils'
import { Package, LayoutDashboard, Box, Truck, LogOut, Plus, Pencil, Trash2, X } from 'lucide-react'
import toast from 'react-hot-toast'

interface Product {
  id: string
  name: string
  slug: string
  description: string | null
  price: number
  image: string | null
  categoryId: string
  active: boolean
  featured: boolean
  category: { name: string }
}

interface Category {
  id: string
  name: string
  slug: string
}

export default function AdminProductosPage() {
  const router = useRouter()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [form, setForm] = useState({
    name: '', description: '', price: '', categoryId: '', image: '', featured: false, active: true,
  })

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/products').then(r => { if (r.status === 401) { router.push('/admin/login'); return null } return r.json() }),
      fetch('/api/admin/categories').then(r => r.ok ? r.json() : []),
    ]).then(([prods, cats]) => {
      if (prods) setProducts(prods)
      if (cats) setCategories(cats)
    }).finally(() => setLoading(false))
  }, [router])

  const resetForm = () => {
    setForm({ name: '', description: '', price: '', categoryId: '', image: '', featured: false, active: true })
    setEditing(null)
    setShowForm(false)
  }

  const editProduct = (p: Product) => {
    setForm({
      name: p.name,
      description: p.description || '',
      price: p.price.toString(),
      categoryId: p.categoryId,
      image: p.image || '',
      featured: p.featured,
      active: p.active,
    })
    setEditing(p)
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const method = editing ? 'PUT' : 'POST'
    const body = editing ? { ...form, id: editing.id } : form

    const res = await fetch('/api/admin/products', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    if (res.ok) {
      toast.success(editing ? 'Producto actualizado' : 'Producto creado')
      // Refresh
      const prods = await fetch('/api/admin/products').then(r => r.json())
      setProducts(prods)
      resetForm()
    } else {
      toast.error('Error al guardar')
    }
  }

  const deleteProduct = async (id: string) => {
    if (!confirm('¿Eliminar este producto?')) return
    const res = await fetch('/api/admin/products', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    if (res.ok) {
      setProducts(products.filter(p => p.id !== id))
      toast.success('Producto eliminado')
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
          <Link href="/admin/pedidos" className="flex items-center gap-2 px-4 py-2 bg-white text-brown border-2 border-beige-dark rounded-full text-sm font-medium hover:border-mustard whitespace-nowrap"><Package size={16} /> Pedidos</Link>
          <Link href="/admin/productos" className="flex items-center gap-2 px-4 py-2 bg-terracotta text-white rounded-full text-sm font-medium whitespace-nowrap"><Box size={16} /> Productos</Link>
          <Link href="/admin/zonas" className="flex items-center gap-2 px-4 py-2 bg-white text-brown border-2 border-beige-dark rounded-full text-sm font-medium hover:border-mustard whitespace-nowrap"><Truck size={16} /> Zonas</Link>
        </nav>

        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-display font-bold text-brown-dark">Productos</h1>
          <button onClick={() => { resetForm(); setShowForm(true) }} className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
            <Plus size={16} /> Nuevo Producto
          </button>
        </div>

        {/* Product Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-bold text-brown-dark">
                  {editing ? 'Editar Producto' : 'Nuevo Producto'}
                </h2>
                <button onClick={resetForm}><X size={24} className="text-brown-light" /></button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-brown mb-1">Nombre *</label>
                  <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} required
                    className="w-full px-4 py-2 rounded-xl border-2 border-beige-dark focus:border-mustard focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-brown mb-1">Descripción</label>
                  <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={3}
                    className="w-full px-4 py-2 rounded-xl border-2 border-beige-dark focus:border-mustard focus:outline-none resize-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-brown mb-1">Precio (MXN) *</label>
                    <input type="number" step="0.01" value={form.price} onChange={e => setForm({...form, price: e.target.value})} required
                      className="w-full px-4 py-2 rounded-xl border-2 border-beige-dark focus:border-mustard focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-brown mb-1">Categoría *</label>
                    <select value={form.categoryId} onChange={e => setForm({...form, categoryId: e.target.value})} required
                      className="w-full px-4 py-2 rounded-xl border-2 border-beige-dark focus:border-mustard focus:outline-none">
                      <option value="">Seleccionar</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-brown mb-1">URL de Imagen</label>
                  <input value={form.image} onChange={e => setForm({...form, image: e.target.value})}
                    placeholder="https://..."
                    className="w-full px-4 py-2 rounded-xl border-2 border-beige-dark focus:border-mustard focus:outline-none" />
                </div>
                <div className="flex gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.featured} onChange={e => setForm({...form, featured: e.target.checked})} className="accent-terracotta" />
                    <span className="text-sm text-brown">Destacado</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.active} onChange={e => setForm({...form, active: e.target.checked})} className="accent-terracotta" />
                    <span className="text-sm text-brown">Activo</span>
                  </label>
                </div>
                <button type="submit" className="btn-primary w-full py-3">
                  {editing ? 'Guardar Cambios' : 'Crear Producto'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Products Table */}
        <div className="bg-white rounded-2xl border-2 border-beige-dark overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-beige-light">
                  <th className="text-left py-3 px-4 text-brown-light font-medium">Producto</th>
                  <th className="text-left py-3 px-4 text-brown-light font-medium">Categoría</th>
                  <th className="text-right py-3 px-4 text-brown-light font-medium">Precio</th>
                  <th className="text-center py-3 px-4 text-brown-light font-medium">Estado</th>
                  <th className="text-center py-3 px-4 text-brown-light font-medium">Destacado</th>
                  <th className="text-right py-3 px-4 text-brown-light font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-t border-beige-light hover:bg-beige-light/50">
                    <td className="py-3 px-4 font-medium text-brown-dark">{p.name}</td>
                    <td className="py-3 px-4 text-brown-light">{p.category.name}</td>
                    <td className="py-3 px-4 text-right text-brown-dark">{formatPrice(p.price)}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs ${p.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {p.active ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">{p.featured ? '⭐' : '-'}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => editProduct(p)} className="p-1 text-brown-light hover:text-mustard"><Pencil size={16} /></button>
                        <button onClick={() => deleteProduct(p.id)} className="p-1 text-brown-light hover:text-terracotta"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
