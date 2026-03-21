import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { formatPrice } from '@/lib/utils'
import AddToCartButton from '@/components/AddToCartButton'
import ProductGrid from '@/components/ProductGrid'

export const dynamic = 'force-dynamic'

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  const product = await prisma.product.findUnique({
    where: { slug },
    include: { category: true },
  })

  if (!product || !product.active) notFound()

  const related = await prisma.product.findMany({
    where: {
      active: true,
      categoryId: product.categoryId,
      id: { not: product.id },
    },
    include: { category: true },
    take: 4,
  })

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      {/* Breadcrumb */}
      <nav className="mb-8 text-sm text-brown-light">
        <Link href="/productos" className="hover:text-terracotta">Productos</Link>
        <span className="mx-2">/</span>
        <Link href={`/productos?categoria=${product.category.slug}`} className="hover:text-terracotta">
          {product.category.name}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-brown-dark">{product.name}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-12">
        {/* Image */}
        <div className="aspect-square bg-beige-light rounded-3xl overflow-hidden flex items-center justify-center">
          {product.image ? (
            <div
              className="w-full h-full bg-center bg-cover"
              style={{ backgroundImage: `url(${product.image})` }}
            />
          ) : (
            <span className="text-9xl">🍞</span>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col justify-center">
          <span className="inline-block bg-mustard text-brown-dark text-sm font-bold px-3 py-1 rounded-full w-fit mb-4">
            {product.category.name}
          </span>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-brown-dark mb-4">
            {product.name}
          </h1>
          {product.description && (
            <p className="text-brown-light text-lg leading-relaxed mb-6">
              {product.description}
            </p>
          )}
          <div className="text-3xl font-bold text-terracotta mb-8">
            {formatPrice(product.price)}
          </div>

          <AddToCartButton
            product={{
              id: product.id,
              name: product.name,
              slug: product.slug,
              price: product.price,
              image: product.image,
            }}
          />

          <div className="mt-8 p-4 bg-beige-light rounded-2xl">
            <h3 className="font-display font-bold text-brown-dark mb-2">Información</h3>
            <ul className="space-y-1 text-sm text-brown-light">
              <li>• Producto artesanal hecho al momento</li>
              <li>• Ingredientes naturales y frescos</li>
              <li>• Disponible para entrega a domicilio en CDMX</li>
              <li>• También disponible para recoger en tienda</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-display font-bold text-brown-dark mb-8">
            También te puede gustar
          </h2>
          <ProductGrid
            products={related.map((p) => ({
              id: p.id,
              name: p.name,
              slug: p.slug,
              price: p.price,
              image: p.image,
              category: p.category.name,
            }))}
          />
        </div>
      )}
    </div>
  )
}
