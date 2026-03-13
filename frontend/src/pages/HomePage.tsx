import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { ChevronRight, Shield, Truck, Star, Phone, CheckCircle } from 'lucide-react'
import { getCategories } from '@/api/client'
import { MOCK_CATEGORIES } from '@/data/mockInflatables'
import HomepageCatalogSection from '@/components/HomepageCatalogSection'

const CATEGORIES_ICONS: Record<string, string> = {
  'classic-bouncers': '🏰',
  'combo-units': '🎡',
  'water-slides': '💦',
  'obstacle-courses': '🏆',
  'interactive-games': '🎮',
}

const TRUST_ITEMS = [
  { icon: <Shield className="text-brand-500" size={32} />, title: 'Fully Insured', desc: 'All inflatables are insured and regularly inspected for safety' },
  { icon: <Truck className="text-brand-500" size={32} />, title: 'Free Setup & Pickup', desc: 'We deliver, set up, and pick up — you just have fun' },
  { icon: <Star className="text-brand-500" size={32} />, title: '5-Star Rated', desc: 'Hundreds of happy customers across Greater Houston' },
  { icon: <CheckCircle className="text-brand-500" size={32} />, title: 'Secure Online Booking', desc: 'Reserve your date in minutes with a small deposit' },
]

const FAQS = [
  { q: 'What areas do you deliver to?', a: 'We serve Greater Houston including Katy, Sugar Land, The Woodlands, Pearland, and surrounding areas. Check our service area page for ZIP codes.' },
  { q: 'How far in advance should I book?', a: 'We recommend booking 2-4 weeks in advance for weekends and holidays. Last-minute bookings are available based on inventory.' },
  { q: 'Is a deposit required?', a: 'Yes, we require a 30% deposit to secure your date. The balance is due on the day of your event.' },
  { q: 'What if it rains?', a: 'Safety is our priority. We monitor weather and will work with you on rescheduling if conditions are unsafe.' },
  { q: 'Do I need a generator?', a: 'Most residential areas have adequate power. If you\'re at a park or venue without outlets, we offer generator rentals.' },
]

export default function HomePage() {
  const { data: apiCategories } = useQuery({ queryKey: ['categories'], queryFn: getCategories })

  const categories = apiCategories && apiCategories.length > 0
    ? apiCategories
    : MOCK_CATEGORIES

  return (
    <>
      <Helmet>
        <title>Bounce House Houston — Inflatable Rentals for Parties & Events</title>
        <meta name="description" content="Book premium inflatable rentals in Houston, TX. Bounce houses, water slides, obstacle courses and more. Real-time availability and online booking." />
      </Helmet>

      {/* Hero */}
      <section className="relative min-h-screen hero-gradient flex items-center overflow-hidden">
        {/* Animated background blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-brand-500/20 rounded-full blur-3xl animate-bounce-gentle" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl" style={{ animationDelay: '1s' }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white/90 text-sm font-medium mb-8 backdrop-blur-sm">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            Now taking bookings for Summer 2025!
          </div>

          <h1 className="font-display font-bold text-5xl md:text-7xl text-white mb-6 leading-tight">
            Houston's Favorite
            <br />
            <span className="text-gradient">Bounce Houses</span>
          </h1>

          <p className="text-xl text-white/80 max-w-2xl mx-auto mb-10">
            Premium inflatable rentals delivered to your door. Real-time availability, transparent pricing, and online booking in minutes.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/catalog" className="btn-primary text-lg px-8 py-4 shadow-2xl shadow-brand-900/40">
              🎪 Browse Inflatables
            </Link>
            <a href="tel:7135550100" className="btn-outline text-lg px-8 py-4">
              <Phone size={20} />
              Call Us
            </a>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 max-w-lg mx-auto mt-16">
            {[['500+', 'Happy Parties'], ['50+', 'Inflatables'], ['5★', 'Average Rating']].map(([stat, label]) => (
              <div key={label} className="glass rounded-2xl p-4 text-center">
                <div className="text-2xl font-bold text-white">{stat}</div>
                <div className="text-xs text-white/70 mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <ChevronRight size={24} className="text-white/50 rotate-90" />
        </div>
      </section>

      {/* Inflatable Rentals Grid — immediately after hero */}
      <HomepageCatalogSection />

      {/* Categories */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="section-title">Browse by Category</h2>
            <p className="section-subtitle">Something for every party, every age, every occasion</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.map(cat => (
              <Link
                key={cat.id}
                to={`/catalog/${cat.slug}`}
                className="group card p-6 text-center hover:ring-2 hover:ring-brand-400 transition-all"
              >
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-200">
                  {CATEGORIES_ICONS[cat.slug] || '🎉'}
                </div>
                <div className="font-semibold text-gray-800 text-sm">{cat.name}</div>
                <div className="text-xs text-gray-400 mt-1">{cat.inflatable_count} units</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-20 bg-gradient-to-br from-orange-50 to-amber-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="section-title">Why Choose Bounce House Houston?</h2>
            <p className="section-subtitle">We take the work out of party planning</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TRUST_ITEMS.map((item, i) => (
              <div key={i} className="card p-6 text-center hover:ring-2 hover:ring-brand-300">
                <div className="flex justify-center mb-4">{item.icon}</div>
                <h3 className="font-display font-bold text-lg text-gray-900 mb-2">{item.title}</h3>
                <p className="text-sm text-gray-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Service Area Banner */}
      <section className="py-16 bg-gray-900 text-white text-center">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-4xl mb-4">📍</div>
          <h2 className="font-display text-3xl font-bold mb-3">Serving Greater Houston</h2>
          <p className="text-gray-300 mb-6">We deliver to Houston, Katy, Sugar Land, Pearland, The Woodlands, Baytown, Pasadena, and surrounding areas.</p>
          <Link to="/service-area" className="btn-outline">
            Check Your ZIP Code →
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="section-title">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-4">
            {FAQS.map((faq, i) => (
              <details key={i} className="group border border-gray-200 rounded-xl overflow-hidden">
                <summary className="flex items-center justify-between px-6 py-4 font-semibold text-gray-800 cursor-pointer hover:bg-gray-50 list-none">
                  {faq.q}
                  <ChevronRight size={18} className="text-gray-400 group-open:rotate-90 transition-transform" />
                </summary>
                <div className="px-6 pb-4 text-gray-600 text-sm border-t border-gray-100 pt-3">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link to="/faq" className="text-brand-600 font-medium hover:underline">
              See all FAQs →
            </Link>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-brand-500 text-white text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="font-display text-4xl font-bold mb-4">Ready to Make It a Party?</h2>
          <p className="text-white/90 text-lg mb-8">
            Browse our full catalog, check availability for your date, and book in minutes.
          </p>
          <Link to="/catalog" className="inline-flex items-center gap-2 bg-white text-brand-600 font-bold text-lg px-10 py-4 rounded-xl hover:bg-orange-50 transition active:scale-95 shadow-2xl">
            Browse All Inflatables →
          </Link>
        </div>
      </section>
    </>
  )
}
