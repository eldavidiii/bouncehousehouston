'use client'

import { ShoppingCart, Minus, Plus } from 'lucide-react'
import { useState } from 'react'
import { useCartStore } from '@/store/cart'
import toast from 'react-hot-toast'

interface Product {
  id: string
  name: string
  slug: string
  price: number
  image: string | null
}

export default function AddToCartButton({ product }: { product: Product }) {
  const [qty, setQty] = useState(1)
  const addItem = useCartStore((s) => s.addItem)

  const handleAdd = () => {
    for (let i = 0; i < qty; i++) {
      addItem(product)
    }
    toast.success(`${product.name} agregado al carrito (${qty})`)
  }

  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <div className="flex items-center border-2 border-beige-dark rounded-full">
        <button
          onClick={() => setQty(Math.max(1, qty - 1))}
          className="p-3 hover:bg-beige rounded-l-full"
        >
          <Minus size={18} />
        </button>
        <span className="px-6 font-bold text-lg">{qty}</span>
        <button
          onClick={() => setQty(qty + 1)}
          className="p-3 hover:bg-beige rounded-r-full"
        >
          <Plus size={18} />
        </button>
      </div>
      <button onClick={handleAdd} className="btn-primary flex items-center justify-center gap-2 flex-1">
        <ShoppingCart size={20} />
        Agregar al Carrito
      </button>
    </div>
  )
}
