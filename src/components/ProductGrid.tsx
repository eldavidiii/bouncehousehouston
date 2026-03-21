'use client'

import ProductCard from './ProductCard'

interface Product {
  id: string
  name: string
  slug: string
  price: number
  image: string | null
  category?: string
}

export default function ProductGrid({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <span className="text-6xl block mb-4">🍞</span>
        <p className="text-brown-light text-lg">No se encontraron productos</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} {...product} />
      ))}
    </div>
  )
}
