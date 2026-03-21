'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Search } from 'lucide-react'

interface Category {
  id: string
  name: string
  slug: string
}

export default function CategoryFilter({
  categories,
  selected,
}: {
  categories: Category[]
  selected?: string
}) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [search, setSearch] = useState(searchParams.get('buscar') || '')

  const handleCategory = (slug?: string) => {
    const params = new URLSearchParams()
    if (slug) params.set('categoria', slug)
    if (search) params.set('buscar', search)
    router.push(`/productos?${params.toString()}`)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (selected) params.set('categoria', selected)
    if (search) params.set('buscar', search)
    router.push(`/productos?${params.toString()}`)
  }

  return (
    <div className="mb-8 space-y-4">
      {/* Search */}
      <form onSubmit={handleSearch} className="max-w-md mx-auto">
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar productos..."
            className="w-full pl-10 pr-4 py-3 rounded-full border-2 border-beige-dark focus:border-mustard focus:outline-none bg-white text-brown-dark"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-brown-light" size={20} />
        </div>
      </form>

      {/* Category pills */}
      <div className="flex flex-wrap justify-center gap-2">
        <button
          onClick={() => handleCategory()}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
            !selected
              ? 'bg-terracotta text-white'
              : 'bg-beige text-brown hover:bg-beige-dark'
          }`}
        >
          Todos
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => handleCategory(cat.slug)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              selected === cat.slug
                ? 'bg-terracotta text-white'
                : 'bg-beige text-brown hover:bg-beige-dark'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>
    </div>
  )
}
