import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useParams, Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Search, X } from 'lucide-react'
import { getInflatables, getCategories } from '@/api/client'
import { MOCK_INFLATABLES, MOCK_CATEGORIES } from '@/data/mockInflatables'
import ProductCard from '@/components/ProductCard'
import { clsx } from 'clsx'

export default function CatalogPage() {
  const { category } = useParams<{ category?: string }>()
  const [search, setSearch] = useState('')
  const [wetDry, setWetDry] = useState<string>('')


  const { data: catalog, isLoading } = useQuery({
    queryKey: ['inflatables', { category, search, wetDry }],
    queryFn: () => getInflatables({
      category,
      search: search || undefined,
      wet_dry: wetDry || undefined,
    }),
  })

  const { data: apiCategories } = useQuery({ queryKey: ['categories'], queryFn: getCategories })

  const categories = apiCategories && apiCategories.length > 0 ? apiCategories : MOCK_CATEGORIES

  // Fall back to mock data when API returns no results and no filters are active
  const hasCatalogResults = catalog && catalog.results.length > 0
  const mockFiltered = MOCK_INFLATABLES.filter(item => {
    if (category && item.category_slug !== category) return false
    if (wetDry && item.wet_dry !== wetDry) return false
    if (search && !item.title.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })
  const displayResults = hasCatalogResults ? catalog.results : mockFiltered
  const displayCount = hasCatalogResults ? catalog.count : mockFiltered.length

  const currentCategory = categories?.find(c => c.slug === category)

  return (
    <>
      <Helmet>
        <title>{currentCategory ? `${currentCategory.name} | ` : ''}Browse Inflatables — Bounce House Houston</title>
        <meta name="description" content="Browse premium inflatable rentals in Houston. Filter by category, style, and wet/dry capability." />
      </Helmet>

      {/* Header */}
      <section className="bg-gradient-to-br from-gray-900 to-gray-800 pt-24 pb-12 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-sm text-gray-400 mb-4">
            <Link to="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <span>Catalog</span>
            {currentCategory && (
              <>
                <span>/</span>
                <span className="text-white">{currentCategory.name}</span>
              </>
            )}
          </div>
          <h1 className="font-display text-4xl font-bold">
            {currentCategory ? currentCategory.name : 'All Inflatables'}
          </h1>
          <p className="text-gray-300 mt-2">
            {displayCount} inflatables available in Houston, TX
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search inflatables..."
              className="input pl-10"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <X size={16} />
              </button>
            )}
          </div>

          {/* Wet/Dry filter */}
          <div className="flex gap-2">
            {[['', 'All'], ['dry', 'Dry Only'], ['wet', 'Wet Only'], ['both', 'Wet & Dry']].map(([val, label]) => (
              <button
                key={val}
                onClick={() => setWetDry(val)}
                className={clsx(
                  'px-4 py-2 rounded-xl text-sm font-medium border transition-all',
                  wetDry === val
                    ? 'bg-brand-500 border-brand-500 text-white'
                    : 'bg-white border-gray-300 text-gray-600 hover:border-brand-400'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Category pills */}
        {categories && (
          <div className="flex flex-wrap gap-2 mb-8">
            <Link
              to="/catalog"
              className={clsx(
                'px-4 py-2 rounded-full text-sm font-medium transition-all border',
                !category ? 'bg-brand-500 border-brand-500 text-white' : 'bg-white border-gray-300 text-gray-600 hover:border-brand-400'
              )}
            >
              All
            </Link>
            {categories.map(cat => (
              <Link
                key={cat.id}
                to={`/catalog/${cat.slug}`}
                className={clsx(
                  'px-4 py-2 rounded-full text-sm font-medium transition-all border',
                  category === cat.slug ? 'bg-brand-500 border-brand-500 text-white' : 'bg-white border-gray-300 text-gray-600 hover:border-brand-400'
                )}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        )}

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="rounded-2xl bg-gray-100 animate-pulse aspect-[3/4]" />
            ))}
          </div>
        ) : displayResults.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {displayResults.map(item => (
              <ProductCard key={item.id} inflatable={item} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No results found</h3>
            <p className="text-gray-500 mb-6">Try adjusting your filters or search term</p>
            <button onClick={() => { setSearch(''); setWetDry('') }} className="btn-primary">
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </>
  )
}
