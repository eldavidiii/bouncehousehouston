import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import ProductGrid from '@/components/ProductGrid'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const featuredProducts = await prisma.product.findMany({
    where: { active: true, featured: true },
    include: { category: true },
    take: 8,
  })

  const categories = await prisma.category.findMany({
    where: { active: true },
    orderBy: { sortOrder: 'asc' },
  })

  return (
    <>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-beige via-beige-light to-cream overflow-hidden">
        <div className="absolute inset-0 retro-pattern opacity-10" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-24 relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-block bg-mustard text-brown-dark text-sm font-bold px-4 py-1 rounded-full mb-6">
              Pan fresco todos los días
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold text-brown-dark leading-tight mb-6">
              El pan de la{' '}
              <span className="text-terracotta">abuela</span>,{' '}
              directo a tu{' '}
              <span className="text-mustard-dark">mesa</span>
            </h1>
            <p className="text-lg md:text-xl text-brown-light mb-8 max-w-2xl mx-auto">
              Horneamos con amor, recetas de familia y los mejores ingredientes.
              Pan artesanal con entrega a domicilio en toda la CDMX.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/productos" className="btn-primary text-lg px-8 py-4">
                Ver Productos
              </Link>
              <Link href="/nosotros" className="btn-secondary text-lg px-8 py-4">
                Nuestra Historia
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      {categories.length > 0 && (
        <section className="py-16 bg-cream">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-display font-bold text-brown-dark mb-3">
                Nuestras Categorías
              </h2>
              <p className="text-brown-light text-lg">Encuentra tu pan favorito</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/productos?categoria=${cat.slug}`}
                  className="bg-white rounded-2xl p-6 text-center border-2 border-beige-dark hover:border-mustard hover:shadow-lg transition-all group"
                >
                  <div className="text-4xl mb-3">
                    {cat.slug === 'pan-dulce' ? '🍞' :
                     cat.slug === 'pan-salado' ? '🥖' :
                     cat.slug === 'pasteles' ? '🎂' :
                     cat.slug === 'galletas' ? '🍪' :
                     cat.slug === 'postres' ? '🍰' :
                     cat.slug === 'especiales' ? '⭐' : '🧁'}
                  </div>
                  <h3 className="font-display font-bold text-brown-dark group-hover:text-terracotta transition-colors">
                    {cat.name}
                  </h3>
                  {cat.description && (
                    <p className="text-sm text-brown-light mt-1">{cat.description}</p>
                  )}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="py-16 bg-beige-light">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-display font-bold text-brown-dark mb-3">
                Los Favoritos de la Casa
              </h2>
              <p className="text-brown-light text-lg">Lo más pedido por nuestros clientes</p>
            </div>
            <ProductGrid products={featuredProducts.map(p => ({
              id: p.id,
              name: p.name,
              slug: p.slug,
              price: p.price,
              image: p.image,
              category: p.category.name,
            }))} />
            <div className="text-center mt-10">
              <Link href="/productos" className="btn-primary text-lg px-8 py-4">
                Ver Todo el Catálogo
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Story Section */}
      <section className="py-16 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="bg-beige rounded-3xl p-8 md:p-12 text-center">
              <span className="text-8xl">👩‍🍳</span>
              <div className="mt-4 text-6xl flex justify-center gap-4">
                <span>🍞</span>
                <span>🥐</span>
                <span>🎂</span>
              </div>
            </div>
            <div>
              <span className="text-mustard font-bold text-sm tracking-wider uppercase">Nuestra Historia</span>
              <h2 className="text-3xl md:text-4xl font-display font-bold text-brown-dark mt-2 mb-6">
                Tres generaciones de tradición panadera
              </h2>
              <p className="text-brown-light leading-relaxed mb-4">
                Mamy Lau comenzó como un sueño en la cocina de nuestra abuela hace más de 40 años.
                Con recetas heredadas de generación en generación, cada pieza de pan lleva el sabor
                de la tradición mexicana y el cariño de nuestra familia.
              </p>
              <p className="text-brown-light leading-relaxed mb-6">
                Hoy seguimos horneando con la misma pasión, usando ingredientes naturales y
                técnicas artesanales que hacen de cada bocado una experiencia única.
              </p>
              <Link href="/nosotros" className="btn-secondary">
                Conoce Más
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Delivery Info */}
      <section className="py-16 bg-terracotta text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-3">
              Entrega a Domicilio en CDMX
            </h2>
            <p className="text-beige text-lg">Pan fresco hasta la puerta de tu casa</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-5xl mb-4">📱</div>
              <h3 className="text-xl font-display font-bold mb-2">Pide en Línea</h3>
              <p className="text-beige-dark">Elige tus productos favoritos y agrégalos al carrito</p>
            </div>
            <div className="text-center">
              <div className="text-5xl mb-4">🚚</div>
              <h3 className="text-xl font-display font-bold mb-2">Te lo Llevamos</h3>
              <p className="text-beige-dark">Entregamos en las principales zonas de la CDMX</p>
            </div>
            <div className="text-center">
              <div className="text-5xl mb-4">😋</div>
              <h3 className="text-xl font-display font-bold mb-2">¡A Disfrutar!</h3>
              <p className="text-beige-dark">Recibe tu pan calientito y disfruta con tu familia</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-beige">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-display font-bold text-brown-dark mb-4">
            ¿Se te antojó?
          </h2>
          <p className="text-brown-light text-lg mb-8">
            Haz tu pedido ahora y recibe pan fresco mañana mismo.
          </p>
          <Link href="/productos" className="btn-primary text-lg px-10 py-4">
            Ordenar Ahora
          </Link>
        </div>
      </section>
    </>
  )
}
