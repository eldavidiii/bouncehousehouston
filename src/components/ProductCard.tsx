'use client'

import Link from 'next/link'
import { ShoppingCart } from 'lucide-react'
import { useCartStore } from '@/store/cart'
import { formatPrice } from '@/lib/utils'
import toast from 'react-hot-toast'

interface ProductCardProps {
  id: string
  name: string
  slug: string
  price: number
  image: string | null
  category?: string
}

export default function ProductCard({ id, name, slug, price, image, category }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem)

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault()
    addItem({ id, name, slug, price, image })
    toast.success(`${name} agregado al carrito`)
  }

  return (
    <Link href={`/productos/${slug}`} className="card-retro group block">
      <div className="aspect-square bg-beige-light relative overflow-hidden">
        {image ? (
          <div
            className="w-full h-full bg-center bg-cover group-hover:scale-105 transition-transform duration-500"
            style={{ backgroundImage: `url(${image})` }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-6xl">🍞</span>
          </div>
        )}
        {category && (
          <span className="absolute top-3 left-3 bg-mustard text-brown-dark text-xs font-bold px-3 py-1 rounded-full">
            {category}
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-display text-lg font-bold text-brown-dark group-hover:text-terracotta transition-colors">
          {name}
        </h3>
        <div className="flex items-center justify-between mt-2">
          <span className="text-xl font-bold text-terracotta">{formatPrice(price)}</span>
          <button
            onClick={handleAdd}
            className="bg-mustard hover:bg-mustard-dark text-brown-dark hover:text-white p-2 rounded-full transition-all"
          >
            <ShoppingCart size={18} />
          </button>
        </div>
      </div>
    </Link>
  )
}
