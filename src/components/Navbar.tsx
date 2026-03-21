'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ShoppingCart, Menu, X } from 'lucide-react'
import { useCartStore } from '@/store/cart'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const itemCount = useCartStore((s) => s.itemCount())

  return (
    <nav className="bg-white border-b-4 border-mustard sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className="w-12 h-12 bg-terracotta rounded-full flex items-center justify-center text-white text-xl font-bold font-display">
              M
            </div>
            <div>
              <span className="text-2xl font-display font-bold text-brown-dark">
                Mamy Lau
              </span>
              <span className="block text-xs text-brown-light -mt-1">
                Panadería Artesanal
              </span>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-brown hover:text-terracotta font-medium transition-colors">
              Inicio
            </Link>
            <Link href="/productos" className="text-brown hover:text-terracotta font-medium transition-colors">
              Productos
            </Link>
            <Link href="/nosotros" className="text-brown hover:text-terracotta font-medium transition-colors">
              Nosotros
            </Link>
            <Link href="/contacto" className="text-brown hover:text-terracotta font-medium transition-colors">
              Contacto
            </Link>
            <Link href="/carrito" className="relative flex items-center gap-1 btn-secondary text-sm py-2 px-4">
              <ShoppingCart size={18} />
              <span>Carrito</span>
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-terracotta text-white w-5 h-5 rounded-full text-xs flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-4">
            <Link href="/carrito" className="relative">
              <ShoppingCart size={24} className="text-brown" />
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-terracotta text-white w-5 h-5 rounded-full text-xs flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Link>
            <button onClick={() => setOpen(!open)} className="text-brown">
              {open ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-beige-light border-t-2 border-beige-dark">
          <div className="px-4 py-4 space-y-3">
            <Link href="/" className="block text-brown hover:text-terracotta font-medium py-2" onClick={() => setOpen(false)}>
              Inicio
            </Link>
            <Link href="/productos" className="block text-brown hover:text-terracotta font-medium py-2" onClick={() => setOpen(false)}>
              Productos
            </Link>
            <Link href="/nosotros" className="block text-brown hover:text-terracotta font-medium py-2" onClick={() => setOpen(false)}>
              Nosotros
            </Link>
            <Link href="/contacto" className="block text-brown hover:text-terracotta font-medium py-2" onClick={() => setOpen(false)}>
              Contacto
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}
