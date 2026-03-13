import { useSearchParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import { format } from 'date-fns'
import { CheckCircle, Calendar, MapPin, Mail, Phone } from 'lucide-react'
import { getReservation } from '@/api/client'

export default function BookingSuccessPage() {
  const [searchParams] = useSearchParams()
  const reservationId = searchParams.get('reservation') || ''

  const { data: reservation } = useQuery({
    queryKey: ['reservation', reservationId],
    queryFn: () => getReservation(reservationId),
    enabled: !!reservationId,
  })

  return (
    <>
      <Helmet>
        <title>Booking Confirmed! — Bounce House Houston</title>
      </Helmet>

      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center px-4 pt-20">
        <div className="max-w-lg w-full text-center">
          {/* Success animation */}
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <CheckCircle size={48} className="text-green-500" />
          </div>

          <h1 className="font-display text-4xl font-bold text-gray-900 mb-3">
            🎉 You're Booked!
          </h1>
          <p className="text-gray-600 text-lg mb-8">
            Your reservation is confirmed. We'll see you at your event!
          </p>

          {reservation && (
            <div className="card p-6 text-left mb-6">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-sm font-medium text-gray-500">Confirmation Number</span>
                <span className="mx-auto" />
                <span className="font-mono font-bold text-lg text-brand-600 bg-brand-50 px-3 py-1 rounded-lg">
                  {reservation.reservation_number}
                </span>
              </div>

              <div className="space-y-3 text-sm">
                {reservation.items[0] && (
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">🎪</span>
                    <div>
                      <div className="font-semibold">{reservation.items[0].inflatable_title}</div>
                      <div className="text-gray-500">Your main rental</div>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <Calendar size={18} className="text-brand-500" />
                  <span>{format(new Date(reservation.event_date + 'T12:00:00'), 'MMMM d, yyyy')}</span>
                </div>
                {reservation.delivery_address && (
                  <div className="flex items-start gap-3">
                    <MapPin size={18} className="text-brand-500 mt-0.5" />
                    <span>{reservation.delivery_address.street}, {reservation.delivery_address.city}</span>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <Mail size={18} className="text-brand-500" />
                  <span>Confirmation sent to {reservation.customer_email}</span>
                </div>
              </div>

              <div className="bg-orange-50 rounded-xl p-4 mt-4 border border-orange-100">
                <div className="flex justify-between text-sm font-medium">
                  <span>Amount Paid</span>
                  <span className="text-green-700">${reservation.amount_paid}</span>
                </div>
                {parseFloat(reservation.balance_due) > 0 && (
                  <div className="flex justify-between text-sm text-gray-500 mt-1">
                    <span>Balance Due on Event Day</span>
                    <span>${reservation.balance_due}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl p-4 text-sm text-gray-600 mb-8 border">
            <div className="font-semibold text-gray-800 mb-2">What happens next?</div>
            <ul className="space-y-2 text-left">
              <li>✅ You'll receive a confirmation email shortly</li>
              <li>📞 We'll call to confirm delivery window (1-2 days before)</li>
              <li>🚚 We'll arrive 1-2 hours before your start time</li>
              <li>💰 Balance is collected on the day of your event</li>
            </ul>
          </div>

          <div className="text-center space-y-3">
            <Link to="/catalog" className="btn-primary w-full">
              Book Another Inflatable
            </Link>
            <a href="tel:7135550100" className="flex items-center justify-center gap-2 text-gray-600 hover:text-brand-600">
              <Phone size={16} />
              Questions? Call (713) 555-0100
            </a>
          </div>
        </div>
      </div>
    </>
  )
}
