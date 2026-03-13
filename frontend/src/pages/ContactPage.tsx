import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { MapPin, Phone, Mail, Clock } from 'lucide-react'
import { checkDeliveryZone } from '@/api/client'
import type { DeliveryZoneCheck } from '@/types'

export default function ContactPage() {
  const [zip, setZip] = useState('')
  const [zoneResult, setZoneResult] = useState<DeliveryZoneCheck | null>(null)
  const [checking, setChecking] = useState(false)

  const handleZipCheck = async () => {
    setChecking(true)
    const result = await checkDeliveryZone(zip)
    setZoneResult(result)
    setChecking(false)
  }

  return (
    <>
      <Helmet>
        <title>Contact Us — Bounce House Houston</title>
        <meta name="description" content="Contact Bounce House Houston. Call, email, or check if we deliver to your area." />
      </Helmet>

      <div className="pt-20 min-h-screen bg-gray-50">
        <section className="bg-gray-900 text-white py-16 text-center">
          <div className="max-w-4xl mx-auto px-4">
            <h1 className="font-display text-4xl font-bold mb-3">Contact Us</h1>
            <p className="text-gray-300 text-lg">Questions? We're here to help plan your perfect party.</p>
          </div>
        </section>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-6">
            <div className="card p-6">
              <h2 className="font-display text-xl font-bold mb-4">Get in Touch</h2>
              <div className="space-y-4">
                <a href="tel:7135550100" className="flex items-center gap-4 p-3 rounded-xl hover:bg-orange-50 transition-colors">
                  <div className="w-10 h-10 bg-brand-100 rounded-xl flex items-center justify-center">
                    <Phone size={18} className="text-brand-600" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">(713) 555-0100</div>
                    <div className="text-sm text-gray-500">Call or text us</div>
                  </div>
                </a>

                <a href="mailto:info@bouncehousehouston.com" className="flex items-center gap-4 p-3 rounded-xl hover:bg-orange-50 transition-colors">
                  <div className="w-10 h-10 bg-brand-100 rounded-xl flex items-center justify-center">
                    <Mail size={18} className="text-brand-600" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">info@bouncehousehouston.com</div>
                    <div className="text-sm text-gray-500">We reply within a few hours</div>
                  </div>
                </a>

                <div className="flex items-center gap-4 p-3">
                  <div className="w-10 h-10 bg-brand-100 rounded-xl flex items-center justify-center">
                    <MapPin size={18} className="text-brand-600" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">Houston, TX</div>
                    <div className="text-sm text-gray-500">Serving Greater Houston area</div>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-3">
                  <div className="w-10 h-10 bg-brand-100 rounded-xl flex items-center justify-center">
                    <Clock size={18} className="text-brand-600" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">Business Hours</div>
                    <div className="text-sm text-gray-500">Mon–Fri 9AM–6PM · Sat–Sun 8AM–8PM</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-display text-xl font-bold mb-4">Check Your Delivery Area</h2>
            <p className="text-gray-500 text-sm mb-4">Enter your ZIP code to see if we deliver to your area and what the delivery fee is.</p>
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                placeholder="Enter ZIP code"
                value={zip}
                onChange={e => setZip(e.target.value)}
                maxLength={5}
                className="input flex-1"
              />
              <button onClick={handleZipCheck} disabled={checking || zip.length < 5} className="btn-primary whitespace-nowrap">
                {checking ? '...' : 'Check'}
              </button>
            </div>

            {zoneResult && (
              <div className={`p-4 rounded-xl text-sm ${zoneResult.serviceable ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                {zoneResult.serviceable ? (
                  <div className="text-green-800">
                    <div className="font-semibold text-base mb-1">✓ Great news! We deliver there.</div>
                    <div><strong>{zoneResult.zone_name}</strong> — ${zoneResult.delivery_fee} delivery fee</div>
                    <div className="text-green-600 mt-1">{zoneResult.description}</div>
                  </div>
                ) : (
                  <div className="text-red-800">
                    <div className="font-semibold mb-1">😕 Outside our service area</div>
                    <div>{zoneResult.message}</div>
                    <div className="mt-2">
                      <a href="tel:7135550100" className="text-red-700 font-medium underline">Call us to check — we may make exceptions!</a>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
