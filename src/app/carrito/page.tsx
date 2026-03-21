'use client'

import Link from 'next/link'
import { Trash2, Minus, Plus, ShoppingBag } from 'lucide-react'
import { useCartStore } from '@/store/cart'
import { formatPrice } from '@/lib/utils'

export default function CarritoPage() {
  const { items, removeItem, updateQuantity, total } = useCartStore()

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <span className="text-8xl block mb-6">🛒</span>
        <h1 className="text-3xl font-display font-bold text-brown-dark mb-4">
          Tu carrito está vacío
        </h1>
        <p className="text-brown-light text-lg mb-8">
          ¡Agrega tus productos favoritos y haz tu pedido!
        </p>
        <Link href="/productos" className="btn-primary text-lg px-8 py-4">
          Ver Productos
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="text-3xl md:text-4xl font-display font-bold text-brown-dark mb-8">
        Tu Carrito
      </h1>

      <div className="space-y-4 mb-8">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-2xl border-2 border-beige-dark p-4 flex items-center gap-4"
          >
            <div className="w-20 h-20 bg-beige-light rounded-xl flex items-center justify-center flex-shrink-0">
              {item.image ? (
                <div
                  className="w-full h-full rounded-xl bg-center bg-cover"
                  style={{ backgroundImage: `url(${item.image})` }}
                />
              ) : (
                <span className="text-3xl">🍞</span>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <Link href={`/productos/${item.slug}`} className="font-display font-bold text-brown-dark hover:text-terracotta">
                {item.name}
              </Link>
              <p className="text-terracotta font-bold">{formatPrice(item.price)}</p>
            </div>

            <div className="flex items-center border-2 border-beige-dark rounded-full">
              <button
                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                className="p-2 hover:bg-beige rounded-l-full"
              >
                <Minus size={14} />
              </button>
              <span className="px-3 font-bold text-sm">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                className="p-2 hover:bg-beige rounded-r-full"
              >
                <Plus size={14} />
              </button>
            </div>

            <div className="text-right min-w-[80px]">
              <p className="font-bold text-brown-dark">{formatPrice(item.price * item.quantity)}</p>
            </div>

            <button
              onClick={() => removeItem(item.id)}
              className="text-brown-light hover:text-terracotta transition-colors p-2"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="bg-beige-light rounded-2xl p-6 border-2 border-beige-dark">
        <div className="flex justify-between items-center text-lg mb-4">
          <span className="text-brown-light">Subtotal</span>
          <span className="font-bold text-brown-dark">{formatPrice(total())}</span>
        </div>
        <div className="flex justify-between items-center text-sm text-brown-light mb-4">
          <span>Envío</span>
          <span>Se calcula al pagar</span>
        </div>
        <hr className="border-beige-dark mb-4" />
        <div className="flex justify-between items-center text-xl mb-6">
          <span className="font-display font-bold text-brown-dark">Total</span>
          <span className="font-bold text-terracotta">{formatPrice(total())}</span>
        </div>
        <Link
          href="/checkout"
          className="btn-primary w-full flex items-center justify-center gap-2 text-lg py-4"
        >
          <ShoppingBag size={20} />
          Proceder al Pago
        </Link>
        <Link href="/productos" className="block text-center text-brown-light hover:text-terracotta mt-4 text-sm">
          Seguir comprando
        </Link>
      </div>
    </div>
  )
}
