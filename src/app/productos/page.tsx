import { prisma } from '@/lib/prisma'
import ProductGrid from '@/components/ProductGrid'
import CategoryFilter from '@/components/CategoryFilter'

export const dynamic = 'force-dynamic'

export default async function ProductosPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; buscar?: string }>
}) {
  const params = await searchParams
  const categorySlug = params.categoria
  const search = params.buscar

  const categories = await prisma.category.findMany({
    where: { active: true },
    orderBy: { sortOrder: 'asc' },
  })

  const products = await prisma.product.findMany({
    where: {
      active: true,
      ...(categorySlug ? { category: { slug: categorySlug } } : {}),
      ...(search ? { name: { contains: search } } : {}),
    },
    include: { category: true },
    orderBy: { name: 'asc' },
  })

  const selectedCategory = categories.find((c) => c.slug === categorySlug)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-3xl md:text-5xl font-display font-bold text-brown-dark mb-3">
          {selectedCategory ? selectedCategory.name : 'Nuestros Productos'}
        </h1>
        <p className="text-brown-light text-lg">
          {selectedCategory?.description || 'Todo el pan que amamos, hecho con cariño'}
        </p>
      </div>

      {/* Search & Filters */}
      <CategoryFilter categories={categories} selected={categorySlug} />

      {/* Products Grid */}
      <ProductGrid
        products={products.map((p) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          price: p.price,
          image: p.image,
          category: p.category.name,
        }))}
      />
    </div>
  )
}
