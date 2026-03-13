import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'

const HOUSTON_AREAS = [
  { name: 'Houston (Inner Loop)', fee: '$0', description: 'Within Loop 610' },
  { name: 'Katy', fee: '$50', description: 'ZIP codes 77449, 77450, 77494' },
  { name: 'Sugar Land', fee: '$50', description: 'ZIP codes 77478, 77479, 77498' },
  { name: 'Pearland', fee: '$60', description: 'ZIP codes 77581, 77584, 77588' },
  { name: 'The Woodlands', fee: '$75', description: 'ZIP codes 77380, 77381, 77382, 77384, 77385, 77386, 77389' },
  { name: 'Baytown / Pasadena', fee: '$60', description: 'ZIP codes 77520, 77521, 77506, 77503, 77504' },
  { name: 'Conroe / Spring', fee: '$75', description: 'ZIP codes 77301, 77302, 77303, 77373, 77379' },
  { name: 'Friendswood / League City', fee: '$65', description: 'ZIP codes 77546, 77573, 77574' },
]

export default function ServiceAreaPage() {
  return (
    <>
      <Helmet>
        <title>Service Area & Delivery — Bounce House Houston</title>
        <meta name="description" content="Bounce House Houston delivers to all of Greater Houston. View delivery fees by area and check your ZIP code for availability." />
      </Helmet>

      <div className="pt-20 min-h-screen bg-gray-50">
        <section className="bg-gray-900 text-white py-16 text-center">
          <div className="max-w-4xl mx-auto px-4">
            <h1 className="font-display text-4xl font-bold mb-3">Service Area & Delivery</h1>
            <p className="text-gray-300 text-lg">We deliver to all of Greater Houston — see fees by area below</p>
          </div>
        </section>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
          <div className="text-center mb-10">
            <h2 className="section-title">Delivery Areas & Fees</h2>
            <p className="section-subtitle">Delivery includes setup and pickup. All fees are per event.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
            {HOUSTON_AREAS.map(area => (
              <div key={area.name} className="card p-4 flex items-center justify-between border border-gray-200">
                <div>
                  <h3 className="font-semibold text-gray-900">{area.name}</h3>
                  <p className="text-sm text-gray-500">{area.description}</p>
                </div>
                <div className="text-right shrink-0 ml-4">
                  <div className="text-xl font-bold text-brand-600">{area.fee}</div>
                  <div className="text-xs text-gray-400">delivery</div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 mb-8">
            <h3 className="font-semibold text-blue-900 text-lg mb-2">Don't see your area?</h3>
            <p className="text-blue-700 mb-3">We may still be able to deliver to you! Give us a call to discuss options for areas outside our standard zones.</p>
            <a href="tel:7135550100" className="btn-primary">Call (713) 555-0100</a>
          </div>

          <div className="">
            <h3 className="font-display text-xl font-bold text-gray-900 mb-4">What's included in delivery?</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                '🚚 Delivery to your event location',
                '🏗️ Professional setup and inflation',
                '🔌 Blower/pump equipment provided',
                '✅ Safety inspection before each rental',
                '📞 Day-before confirmation call',
                '🛻 Pickup at end of rental period',
              ].map(item => (
                <div key={item} className="flex items-center gap-2 text-gray-700">
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="text-center mt-12">
            <Link to="/catalog" className="btn-primary text-lg px-10 py-4">
              Browse Inflatables →
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
