import { Link } from 'react-router-dom'
import { Droplets, Users, Calendar } from 'lucide-react'
import type { InflatableListItem } from '@/types'

interface ProductCardProps {
  inflatable: InflatableListItem
}

const WET_DRY_LABELS = {
  dry: { label: 'Dry Only', className: 'badge-dry' },
  wet: { label: 'Wet Only', className: 'badge-wet' },
  both: { label: 'Wet & Dry', className: 'badge-both' },
}

export default function ProductCard({ inflatable }: ProductCardProps) {
  const wetDry = WET_DRY_LABELS[inflatable.wet_dry] || WET_DRY_LABELS.dry
  const price = parseFloat(inflatable.base_price)

  return (
    <Link to={`/inflatable/${inflatable.slug}`} className="group card block transition-transform hover:-translate-y-1">
      {/* Image */}
      <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
        {inflatable.thumbnail_url ? (
          <img
            src={inflatable.thumbnail_url}
            alt={inflatable.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl bg-gradient-to-br from-orange-100 to-orange-200">
            🎪
          </div>
        )}
        <div className="absolute top-3 left-3">
          <span className={wetDry.className}>
            {wetDry.label}
          </span>
        </div>
        {inflatable.featured && (
          <div className="absolute top-3 right-3">
            <span className="badge bg-brand-500 text-white">⭐ Featured</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <p className="text-xs text-brand-500 font-semibold uppercase tracking-wider mb-1">
          {inflatable.category_name}
        </p>
        <h3 className="font-display font-bold text-gray-900 text-lg leading-snug mb-2 group-hover:text-brand-600 transition-colors">
          {inflatable.title}
        </h3>
        <p className="text-sm text-gray-500 line-clamp-2 mb-4">
          {inflatable.short_description}
        </p>

        {/* Meta */}
        <div className="flex items-center gap-4 text-xs text-gray-400 mb-4">
          {inflatable.capacity && (
            <span className="flex items-center gap-1">
              <Users size={13} />
              Up to {inflatable.capacity}
            </span>
          )}
          {inflatable.age_recommendation && (
            <span>{inflatable.age_recommendation}</span>
          )}
          {inflatable.wet_dry === 'wet' || inflatable.wet_dry === 'both' ? (
            <span className="flex items-center gap-1 text-sky-500">
              <Droplets size={13} />
              Water fun!
            </span>
          ) : null}
        </div>

        {/* Price + CTA */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-2xl font-bold text-gray-900">${price.toFixed(0)}</span>
            <span className="text-xs text-gray-400 ml-1">/ day</span>
          </div>
          <span className="btn-primary py-2 px-4 text-sm group-hover:bg-brand-600">
            <Calendar size={14} />
            Book Now
          </span>
        </div>
      </div>
    </Link>
  )
}
