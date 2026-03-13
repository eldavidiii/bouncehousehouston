import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { getFeaturedInflatables } from '@/api/client'
import { MOCK_INFLATABLES } from '@/data/mockInflatables'
import ProductCard from './ProductCard'

export default function HomepageCatalogSection() {
  const { data: apiInflatables } = useQuery({
    queryKey: ['featured'],
    queryFn: getFeaturedInflatables,
  })

  // Use API data if available, otherwise fall back to mock data
  const inflatables = apiInflatables && apiInflatables.length > 0
    ? apiInflatables
    : MOCK_INFLATABLES

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="section-title">Browse Our Inflatable Rentals</h2>
          <p className="section-subtitle">
            Pick your favorite and book online in minutes — delivery &amp; setup included
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {inflatables.slice(0, 8).map(item => (
            <ProductCard key={item.id} inflatable={item} />
          ))}
        </div>

        <div className="text-center mt-12">
          <Link to="/catalog" className="btn-primary text-lg px-10 py-4">
            View All Inflatables →
          </Link>
        </div>
      </div>
    </section>
  )
}
