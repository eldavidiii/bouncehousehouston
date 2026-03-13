import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import { DayPicker } from 'react-day-picker'
import { format, isBefore, startOfDay } from 'date-fns'
import { ChevronLeft, ChevronRight, Zap, Users, Maximize, Droplets, Clock } from 'lucide-react'
import { getInflatable, getAvailabilityCalendar, calculatePrice } from '@/api/client'
import { getMockInflatableBySlug } from '@/data/mockInflatables'

import 'react-day-picker/dist/style.css'



export default function InflatableDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const [selectedDate, setSelectedDate] = useState<Date | undefined>()
  const [calendarMonth, setCalendarMonth] = useState(new Date())
  const [activeImage, setActiveImage] = useState(0)

  const { data: apiInflatable, isLoading } = useQuery({
    queryKey: ['inflatable', slug],
    queryFn: () => getInflatable(slug!),
    enabled: !!slug,
  })

  // Fall back to mock data when the API has no result
  const inflatable = apiInflatable || (slug ? getMockInflatableBySlug(slug) : undefined)
  const isMock = !apiInflatable && !!inflatable

  const { data: availability } = useQuery({
    queryKey: ['availability', inflatable?.id, calendarMonth.getFullYear(), calendarMonth.getMonth() + 1],
    queryFn: () => getAvailabilityCalendar(
      inflatable!.id,
      calendarMonth.getFullYear(),
      calendarMonth.getMonth() + 1,
    ),
    enabled: !!inflatable && !isMock,
  })

  const { data: pricing } = useQuery({
    queryKey: ['pricing', inflatable?.id, selectedDate?.toISOString()],
    queryFn: () => calculatePrice({
      inflatable_id: inflatable!.id,
      event_date: format(selectedDate!, 'yyyy-MM-dd'),
    }),
    enabled: !!inflatable && !!selectedDate && !isMock,
  })

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center">
          <div className="text-4xl animate-bounce">🎪</div>
          <p className="text-gray-500 mt-4">Loading...</p>
        </div>
      </div>
    )
  }

  if (!inflatable) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center">
          <div className="text-5xl mb-4">😕</div>
          <h2 className="text-xl font-semibold">Inflatable not found</h2>
          <Link to="/catalog" className="btn-primary mt-4">Back to Catalog</Link>
        </div>
      </div>
    )
  }

  const allImages = [
    inflatable.thumbnail_url,
    ...inflatable.media.filter(m => m.media_type === 'image' && m.image).map(m => m.image),
  ].filter(Boolean) as string[]

  const isDateAvailable = (d: Date): boolean => {
    if (isBefore(d, startOfDay(new Date()))) return false
    if (!availability) return true
    const key = format(d, 'yyyy-MM-dd')
    return availability.availability[key] === 'available'
  }

  const isDateDisabled = (d: Date): boolean => !isDateAvailable(d)

  // Generate a local price breakdown for mock inflatables
  const mockPricing = isMock && inflatable && selectedDate ? (() => {
    const base = parseFloat(inflatable.base_price)
    const day = selectedDate.getDay()
    const isWeekend = day === 0 || day === 5 || day === 6
    const weekendPrice = inflatable.weekend_price ? parseFloat(inflatable.weekend_price) : base
    const effectiveBase = isWeekend ? weekendPrice : base
    const adjustment = effectiveBase - base
    const taxRate = 0.0825
    const tax = effectiveBase * taxRate
    const total = effectiveBase + tax
    const deposit = total * 0.3
    return {
      base_price: base.toFixed(2),
      date_adjustment: adjustment.toFixed(2),
      date_rule_label: isWeekend ? 'Weekend rate' : '',
      tax_rate: taxRate.toFixed(4),
      tax_amount: tax.toFixed(2),
      total_amount: total.toFixed(2),
      deposit_amount: deposit.toFixed(2),
      deposit_percentage: '30',
    }
  })() : null

  const effectivePricing = pricing || mockPricing

  return (
    <>
      <Helmet>
        <title>{inflatable.meta_title || `${inflatable.title} — Bounce House Houston`}</title>
        <meta name="description" content={inflatable.meta_description || inflatable.short_description} />
      </Helmet>

      <div className="pt-20 min-h-screen">
        {/* Breadcrumb */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Link to="/" className="hover:text-brand-600">Home</Link>
            <ChevronRight size={14} />
            <Link to="/catalog" className="hover:text-brand-600">Catalog</Link>
            <ChevronRight size={14} />
            <span className="text-gray-800">{inflatable.title}</span>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
            {/* Left: Gallery + Details */}
            <div className="lg:col-span-3 space-y-8">
              {/* Gallery */}
              <div>
                <div className="relative aspect-video rounded-2xl overflow-hidden bg-gray-100 shadow-lg">
                  {allImages.length > 0 ? (
                    <img
                      src={allImages[activeImage]}
                      alt={inflatable.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-7xl">🎪</div>
                  )}
                  {allImages.length > 1 && (
                    <>
                      <button
                        onClick={() => setActiveImage(p => Math.max(0, p - 1))}
                        className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70"
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <button
                        onClick={() => setActiveImage(p => Math.min(allImages.length - 1, p + 1))}
                        className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </>
                  )}
                </div>

                {/* Thumbnails */}
                {allImages.length > 1 && (
                  <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
                    {allImages.map((img, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveImage(i)}
                        className={`shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${activeImage === i ? 'border-brand-500' : 'border-transparent'}`}
                      >
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}

                {/* Video */}
                {inflatable.video_embed_url && (
                  <div className="mt-4 aspect-video rounded-xl overflow-hidden">
                    <iframe
                      src={inflatable.video_embed_url}
                      className="w-full h-full"
                      allowFullScreen
                      title={`${inflatable.title} video`}
                    />
                  </div>
                )}
              </div>

              {/* Info */}
              <div>
                <h1 className="font-display text-3xl font-bold text-gray-900 mb-2">{inflatable.title}</h1>
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className={`badge ${inflatable.wet_dry === 'wet' ? 'badge-wet' : inflatable.wet_dry === 'both' ? 'badge-both' : 'badge-dry'}`}>
                    <Droplets size={12} className="mr-1" />
                    {inflatable.wet_dry === 'dry' ? 'Dry Only' : inflatable.wet_dry === 'wet' ? 'Wet Only' : 'Wet & Dry'}
                  </span>
                  {inflatable.category && (
                    <span className="badge bg-gray-100 text-gray-600">{inflatable.category.name}</span>
                  )}
                </div>
                <p className="text-gray-600 text-lg leading-relaxed">{inflatable.description}</p>
              </div>

              {/* Specs grid */}
              <div className="grid grid-cols-2 gap-4">
                {inflatable.dimensions_display && (
                  <div className="bg-gray-50 rounded-xl p-4 flex items-start gap-3">
                    <Maximize className="text-brand-500 mt-0.5" size={20} />
                    <div>
                      <div className="text-xs text-gray-500 font-medium uppercase">Dimensions</div>
                      <div className="font-semibold text-gray-800">{inflatable.dimensions_display}</div>
                    </div>
                  </div>
                )}
                {inflatable.capacity && (
                  <div className="bg-gray-50 rounded-xl p-4 flex items-start gap-3">
                    <Users className="text-brand-500 mt-0.5" size={20} />
                    <div>
                      <div className="text-xs text-gray-500 font-medium uppercase">Max Capacity</div>
                      <div className="font-semibold text-gray-800">Up to {inflatable.capacity} kids</div>
                    </div>
                  </div>
                )}
                {inflatable.power_requirements && (
                  <div className="bg-gray-50 rounded-xl p-4 flex items-start gap-3">
                    <Zap className="text-brand-500 mt-0.5" size={20} />
                    <div>
                      <div className="text-xs text-gray-500 font-medium uppercase">Power</div>
                      <div className="font-semibold text-gray-800 text-sm">{inflatable.power_requirements}</div>
                    </div>
                  </div>
                )}
                {inflatable.age_recommendation && (
                  <div className="bg-gray-50 rounded-xl p-4 flex items-start gap-3">
                    <Clock className="text-brand-500 mt-0.5" size={20} />
                    <div>
                      <div className="text-xs text-gray-500 font-medium uppercase">Age Range</div>
                      <div className="font-semibold text-gray-800">{inflatable.age_recommendation}</div>
                    </div>
                  </div>
                )}
              </div>

              {inflatable.setup_requirements && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <h4 className="font-semibold text-blue-900 mb-1">Setup Requirements</h4>
                  <p className="text-blue-700 text-sm">{inflatable.setup_requirements}</p>
                </div>
              )}
            </div>

            {/* Right: Calendar + Booking */}
            <div className="lg:col-span-2">
              <div className="sticky top-24 space-y-4">
                {/* Price card */}
                <div className="card p-6 border border-gray-200">
                  <div className="flex items-baseline gap-1 mb-4">
                    <span className="text-4xl font-bold text-gray-900">${parseFloat(inflatable.base_price).toFixed(0)}</span>
                    <span className="text-gray-400">/ day</span>
                  </div>

                  {/* Calendar */}
                  <div className="mb-4">
                    <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                      <span>📅</span> Select Your Event Date
                    </h3>
                    <div className="border border-gray-200 rounded-xl overflow-hidden">
                      <DayPicker
                        mode="single"
                        selected={selectedDate}
                        onSelect={setSelectedDate}
                        onMonthChange={setCalendarMonth}
                        disabled={isDateDisabled}
                        month={calendarMonth}
                        className="!p-3 !m-0 w-full"
                      />
                    </div>

                    {/* Legend */}
                    <div className="flex gap-3 mt-2 text-xs text-gray-500 flex-wrap">
                      <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-green-400 inline-block" /> Available</span>
                      <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-red-400 inline-block" /> Booked</span>
                      <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-gray-300 inline-block" /> Unavailable</span>
                    </div>
                  </div>

                  {/* Pricing breakdown */}
                  {selectedDate && effectivePricing && (
                    <div className="bg-orange-50 rounded-xl p-4 mb-4 space-y-1.5 text-sm">
                      <div className="font-semibold text-gray-800 mb-2">
                        Price breakdown for {format(selectedDate, 'MMMM d, yyyy')}
                      </div>
                      <div className="flex justify-between text-gray-600">
                        <span>Base price</span><span>${effectivePricing.base_price}</span>
                      </div>
                      {parseFloat(effectivePricing.date_adjustment) !== 0 && (
                        <div className="flex justify-between text-gray-600">
                          <span>{effectivePricing.date_rule_label || 'Adjustment'}</span>
                          <span className={parseFloat(effectivePricing.date_adjustment) > 0 ? 'text-red-600' : 'text-green-600'}>
                            {parseFloat(effectivePricing.date_adjustment) > 0 ? '+' : ''}${effectivePricing.date_adjustment}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between text-gray-600 border-t pt-1.5 mt-1.5">
                        <span>Tax ({(parseFloat(effectivePricing.tax_rate) * 100).toFixed(2)}%)</span>
                        <span>${effectivePricing.tax_amount}</span>
                      </div>
                      <div className="flex justify-between font-bold text-gray-900 text-base">
                        <span>Total</span><span>${effectivePricing.total_amount}</span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Deposit to book: <strong>${effectivePricing.deposit_amount}</strong> ({effectivePricing.deposit_percentage}%)
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => selectedDate && navigate(`/book/${inflatable.slug}?date=${format(selectedDate, 'yyyy-MM-dd')}`)}
                    disabled={!selectedDate}
                    className={`btn-primary w-full text-lg py-4 ${!selectedDate ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {selectedDate ? `Reserve for ${format(selectedDate, 'MMM d')} →` : 'Select a Date to Reserve'}
                  </button>

                  <p className="text-xs text-gray-400 text-center mt-3">
                    Only {inflatable.deposit_percentage}% deposit required to secure your date
                  </p>
                </div>

                {/* Safety & info */}
                <div className="text-sm text-gray-500 space-y-2 px-1">
                  <div className="flex items-start gap-2">
                    <span>🛡️</span>
                    <span>Fully insured. Safety-inspected before every rental.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span>🚚</span>
                    <span>Free delivery, setup, and pickup included.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span>📞</span>
                    <span>Questions? <a href="tel:7135550100" className="text-brand-600 underline">(713) 555-0100</a></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
