import { useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import { format } from 'date-fns'
import { getReservation, createCheckoutSession } from '@/api/client'

export default function CheckoutPage() {
  const [searchParams] = useSearchParams()
  const reservationId = searchParams.get('reservation') || ''
  const [paymentType, setPaymentType] = useState<'deposit' | 'full'>('deposit')

  const { data: reservation, isLoading } = useQuery({
    queryKey: ['reservation', reservationId],
    queryFn: () => getReservation(reservationId),
    enabled: !!reservationId,
  })

  const { mutate: checkout, isPending } = useMutation({
    mutationFn: () => createCheckoutSession(reservationId, paymentType),
    onSuccess: (data) => {
      window.location.href = data.session_url
    },
  })

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-4xl animate-bounce">🎪</div>
      </div>
    )
  }

  if (!reservation) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20 text-center">
        <div>
          <div className="text-5xl mb-4">😕</div>
          <h2 className="text-xl font-semibold mb-4">Reservation not found</h2>
          <Link to="/catalog" className="btn-primary">Browse Inflatables</Link>
        </div>
      </div>
    )
  }

  const depositAmount = parseFloat(reservation.deposit_amount)
  const totalAmount = parseFloat(reservation.total_amount)

  return (
    <>
      <Helmet>
        <title>Checkout — Bounce House Houston</title>
      </Helmet>

      <div className="pt-24 min-h-screen bg-gray-50">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
          <h1 className="font-display text-3xl font-bold text-gray-900 mb-2">Complete Your Booking</h1>
          <p className="text-gray-500 mb-8">Reservation #{reservation.reservation_number}</p>

          {/* Order summary */}
          <div className="card p-6 mb-6">
            <h2 className="font-semibold text-gray-800 mb-4">Order Summary</h2>
            {reservation.items.map(item => (
              <div key={item.id} className="flex justify-between py-2 border-b border-gray-100 text-sm">
                <span className="font-medium">{item.inflatable_title}</span>
                <span>${item.line_total}</span>
              </div>
            ))}
            {reservation.addons.map(addon => (
              <div key={addon.id} className="flex justify-between py-2 border-b border-gray-100 text-sm text-gray-600">
                <span>{addon.addon_name}</span>
                <span>+${addon.line_total}</span>
              </div>
            ))}
            <div className="space-y-1 mt-3 text-sm">
              <div className="flex justify-between text-gray-600"><span>Delivery</span><span>${reservation.delivery_fee}</span></div>
              {parseFloat(reservation.damage_waiver) > 0 && <div className="flex justify-between text-gray-600"><span>Damage Waiver</span><span>${reservation.damage_waiver}</span></div>}
              <div className="flex justify-between text-gray-600"><span>Tax</span><span>${reservation.tax_amount}</span></div>
              <div className="flex justify-between font-bold text-base border-t pt-2 mt-2"><span>Total</span><span>${reservation.total_amount}</span></div>
            </div>
            <div className="mt-3 pt-3 border-t text-sm text-gray-600">
              <div>📅 {format(new Date(reservation.event_date + 'T12:00:00'), 'MMMM d, yyyy')}</div>
              <div className="mt-1">📍 {reservation.delivery_address?.street}, {reservation.delivery_address?.city}</div>
            </div>
          </div>

          {/* Payment choice */}
          <div className="card p-6 mb-6">
            <h2 className="font-semibold text-gray-800 mb-4">Payment Option</h2>
            <div className="space-y-3">
              <label className={`block p-4 border-2 rounded-xl cursor-pointer transition-all ${paymentType === 'deposit' ? 'border-brand-500 bg-orange-50' : 'border-gray-200 hover:border-gray-300'}`}>
                <div className="flex items-start gap-3">
                  <input type="radio" name="payment_type" value="deposit" checked={paymentType === 'deposit'} onChange={() => setPaymentType('deposit')} className="mt-1 text-brand-500" />
                  <div>
                    <div className="font-semibold text-gray-900">Pay Deposit Now — ${depositAmount.toFixed(2)}</div>
                    <div className="text-sm text-gray-500 mt-0.5">
                      {reservation.deposit_amount}% deposit secures your date. Balance of ${reservation.balance_due} due on event day.
                    </div>
                  </div>
                </div>
              </label>

              <label className={`block p-4 border-2 rounded-xl cursor-pointer transition-all ${paymentType === 'full' ? 'border-brand-500 bg-orange-50' : 'border-gray-200 hover:border-gray-300'}`}>
                <div className="flex items-start gap-3">
                  <input type="radio" name="payment_type" value="full" checked={paymentType === 'full'} onChange={() => setPaymentType('full')} className="mt-1 text-brand-500" />
                  <div>
                    <div className="font-semibold text-gray-900">Pay in Full Now — ${totalAmount.toFixed(2)}</div>
                    <div className="text-sm text-gray-500 mt-0.5">No balance due on event day. Everything is taken care of!</div>
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Stripe button */}
          <button
            onClick={() => checkout()}
            disabled={isPending}
            className="btn-primary w-full text-lg py-5 shadow-2xl shadow-brand-900/30"
          >
            {isPending ? '⏳ Redirecting...' : `🔒 Pay $${paymentType === 'deposit' ? depositAmount.toFixed(2) : totalAmount.toFixed(2)} with Stripe`}
          </button>

          <p className="text-center text-xs text-gray-400 mt-4">
            Secured by Stripe. Your card information is never stored on our servers.
          </p>
        </div>
      </div>
    </>
  )
}
