import { useState } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import { format } from 'date-fns'
import { getInflatable, calculatePrice, checkDeliveryZone, getAddons, createReservation } from '@/api/client'
import type { DeliveryZoneCheck } from '@/types'

type Step = 'details' | 'delivery' | 'review'

export default function BookingPage() {
  const { slug } = useParams<{ slug: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const eventDate = searchParams.get('date') || ''
  const [step, setStep] = useState<Step>('details')

  // Form state
  const [form, setForm] = useState({
    first_name: '', last_name: '', email: '', phone: '',
    event_start_time: '10:00', event_end_time: '16:00',
    event_type: 'backyard', event_notes: '',
    street: '', city: '', state: 'TX', zip: '', delivery_notes: '',
  })
  const [selectedAddons, setSelectedAddons] = useState<number[]>([])
  const [includeDamageWaiver, setIncludeDamageWaiver] = useState(false)
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZoneCheck | null>(null)
  const [zipChecked, setZipChecked] = useState(false)

  const { data: inflatable } = useQuery({
    queryKey: ['inflatable', slug],
    queryFn: () => getInflatable(slug!),
    enabled: !!slug,
  })

  const { data: addons } = useQuery({ queryKey: ['addons'], queryFn: getAddons })

  const { data: pricing } = useQuery({
    queryKey: ['pricing', inflatable?.id, eventDate, deliveryZone?.zone_id, selectedAddons, includeDamageWaiver],
    queryFn: () => calculatePrice({
      inflatable_id: inflatable!.id,
      event_date: eventDate,
      delivery_zone_id: deliveryZone?.zone_id || null,
      addon_ids: selectedAddons,
      include_damage_waiver: includeDamageWaiver,
    }),
    enabled: !!inflatable && !!eventDate,
  })

  const checkZip = async () => {
    if (!form.zip) return
    const result = await checkDeliveryZone(form.zip)
    setDeliveryZone(result)
    setZipChecked(true)
  }

  const { mutate: submitReservation, isPending } = useMutation({
    mutationFn: () => createReservation({
      inflatable_id: inflatable!.id,
      event_date: eventDate,
      event_start_time: form.event_start_time,
      event_end_time: form.event_end_time,
      event_type: form.event_type,
      event_notes: form.event_notes,
      customer_first_name: form.first_name,
      customer_last_name: form.last_name,
      customer_email: form.email,
      customer_phone: form.phone,
      delivery_street: form.street,
      delivery_city: form.city,
      delivery_state: form.state,
      delivery_zip_code: form.zip,
      delivery_notes: form.delivery_notes,
      delivery_zone_id: deliveryZone?.zone_id || null,
      addon_ids: selectedAddons,
      include_damage_waiver: includeDamageWaiver,
    }),
    onSuccess: (reservation) => {
      navigate(`/checkout?reservation=${reservation.id}`)
    },
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const toggleAddon = (id: number) => {
    setSelectedAddons(prev => prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id])
  }

  if (!inflatable) return null

  const STEPS: Step[] = ['details', 'delivery', 'review']
  const stepIndex = STEPS.indexOf(step)

  return (
    <>
      <Helmet>
        <title>Book {inflatable.title} — Bounce House Houston</title>
      </Helmet>

      <div className="pt-24 min-h-screen bg-gray-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <h1 className="font-display text-3xl font-bold text-gray-900 mb-2">
            Book: {inflatable.title}
          </h1>
          {eventDate && (
            <p className="text-gray-500 mb-8">
              Event Date: <strong>{format(new Date(eventDate + 'T12:00:00'), 'MMMM d, yyyy')}</strong>
            </p>
          )}

          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-8">
            {[['details', 'Your Details'], ['delivery', 'Delivery'], ['review', 'Review']].map(([s, label], i) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${i <= stepIndex ? 'bg-brand-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
                  {i + 1}
                </div>
                <span className={`text-sm font-medium ${i === stepIndex ? 'text-brand-600' : 'text-gray-400'}`}>{label}</span>
                {i < 2 && <div className="w-8 h-px bg-gray-300" />}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form */}
            <div className="lg:col-span-2">
              {step === 'details' && (
                <div className="card p-6 space-y-5">
                  <h2 className="font-display text-xl font-bold">Your Information</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label">First Name</label>
                      <input name="first_name" value={form.first_name} onChange={handleChange} className="input" placeholder="Jane" required />
                    </div>
                    <div>
                      <label className="label">Last Name</label>
                      <input name="last_name" value={form.last_name} onChange={handleChange} className="input" placeholder="Smith" required />
                    </div>
                  </div>
                  <div>
                    <label className="label">Email Address</label>
                    <input name="email" type="email" value={form.email} onChange={handleChange} className="input" placeholder="jane@example.com" required />
                  </div>
                  <div>
                    <label className="label">Phone Number</label>
                    <input name="phone" type="tel" value={form.phone} onChange={handleChange} className="input" placeholder="(713) 555-0100" required />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label">Event Start Time</label>
                      <input name="event_start_time" type="time" value={form.event_start_time} onChange={handleChange} className="input" />
                    </div>
                    <div>
                      <label className="label">Event End Time</label>
                      <input name="event_end_time" type="time" value={form.event_end_time} onChange={handleChange} className="input" />
                    </div>
                  </div>
                  <div>
                    <label className="label">Event Type</label>
                    <select name="event_type" value={form.event_type} onChange={handleChange} className="input">
                      <option value="backyard">Backyard Party</option>
                      <option value="park">Park / Public Venue</option>
                      <option value="school">School Event</option>
                      <option value="corporate">Corporate Event</option>
                      <option value="church">Church / Religious</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Special Notes (optional)</label>
                    <textarea name="event_notes" value={form.event_notes} onChange={handleChange} className="input" rows={3} placeholder="Anything we should know about your event?" />
                  </div>

                  {/* Add-ons */}
                  {addons && addons.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-3">Add-ons</h3>
                      <div className="space-y-2">
                        {addons.map(addon => (
                          <label key={addon.id} className="flex items-start gap-3 p-3 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                            <input
                              type="checkbox"
                              checked={selectedAddons.includes(addon.id)}
                              onChange={() => toggleAddon(addon.id)}
                              className="mt-0.5 text-brand-500 rounded"
                            />
                            <div className="flex-1">
                              <div className="font-medium text-gray-800">{addon.name}</div>
                              <div className="text-sm text-gray-500">{addon.description}</div>
                            </div>
                            <div className="font-semibold text-gray-900">+${addon.price}</div>
                          </label>
                        ))}
                        <label className="flex items-start gap-3 p-3 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                          <input
                            type="checkbox"
                            checked={includeDamageWaiver}
                            onChange={() => setIncludeDamageWaiver(p => !p)}
                            className="mt-0.5 text-brand-500 rounded"
                          />
                          <div className="flex-1">
                            <div className="font-medium text-gray-800">Damage Waiver</div>
                            <div className="text-sm text-gray-500">Covers accidental damage to the inflatable (5% of rental)</div>
                          </div>
                          {pricing && <div className="font-semibold text-gray-900">+${pricing.damage_waiver}</div>}
                        </label>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => setStep('delivery')}
                    disabled={!form.first_name || !form.last_name || !form.email || !form.phone}
                    className="btn-primary w-full"
                  >
                    Next: Delivery Info →
                  </button>
                </div>
              )}

              {step === 'delivery' && (
                <div className="card p-6 space-y-5">
                  <h2 className="font-display text-xl font-bold">Delivery Address</h2>
                  <div>
                    <label className="label">Street Address</label>
                    <input name="street" value={form.street} onChange={handleChange} className="input" placeholder="123 Main St" required />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label">City</label>
                      <input name="city" value={form.city} onChange={handleChange} className="input" placeholder="Houston" required />
                    </div>
                    <div>
                      <label className="label">State</label>
                      <input name="state" value={form.state} onChange={handleChange} className="input" />
                    </div>
                  </div>
                  <div>
                    <label className="label">ZIP Code</label>
                    <div className="flex gap-2">
                      <input name="zip" value={form.zip} onChange={e => { handleChange(e); setZipChecked(false); setDeliveryZone(null) }} className="input" placeholder="77001" maxLength={5} />
                      <button onClick={checkZip} type="button" className="btn-secondary whitespace-nowrap">Check ZIP</button>
                    </div>
                    {zipChecked && deliveryZone && (
                      <div className={`mt-2 p-3 rounded-xl text-sm ${deliveryZone.serviceable ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
                        {deliveryZone.serviceable
                          ? `✓ We deliver here! ${deliveryZone.zone_name}: $${deliveryZone.delivery_fee} delivery fee`
                          : deliveryZone.message}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="label">Delivery Notes (optional)</label>
                    <textarea name="delivery_notes" value={form.delivery_notes} onChange={handleChange} className="input" rows={2} placeholder="Gate code, driveway access, etc." />
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => setStep('details')} className="btn-secondary flex-1">← Back</button>
                    <button
                      onClick={() => setStep('review')}
                      disabled={!form.street || !form.city || !form.zip}
                      className="btn-primary flex-1"
                    >
                      Review Order →
                    </button>
                  </div>
                </div>
              )}

              {step === 'review' && pricing && (
                <div className="card p-6 space-y-5">
                  <h2 className="font-display text-xl font-bold">Review Your Order</h2>
                  <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
                    <div className="font-semibold text-gray-800 mb-2">{inflatable.title}</div>
                    <div className="text-gray-600">📅 {format(new Date(eventDate + 'T12:00:00'), 'MMMM d, yyyy')}</div>
                    <div className="text-gray-600">⏰ {form.event_start_time} – {form.event_end_time}</div>
                    <div className="text-gray-600">📍 {form.street}, {form.city}, {form.state} {form.zip}</div>
                    <div className="text-gray-600">👤 {form.first_name} {form.last_name} | {form.email}</div>
                  </div>

                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between"><span>Subtotal</span><span>${pricing.subtotal}</span></div>
                    {parseFloat(pricing.delivery_fee) > 0 && <div className="flex justify-between"><span>Delivery</span><span>${pricing.delivery_fee}</span></div>}
                    {parseFloat(pricing.addon_total) > 0 && <div className="flex justify-between"><span>Add-ons</span><span>${pricing.addon_total}</span></div>}
                    {parseFloat(pricing.damage_waiver) > 0 && <div className="flex justify-between"><span>Damage Waiver</span><span>${pricing.damage_waiver}</span></div>}
                    <div className="flex justify-between"><span>Tax</span><span>${pricing.tax_amount}</span></div>
                    <div className="flex justify-between font-bold text-base border-t pt-1.5"><span>Total</span><span>${pricing.total_amount}</span></div>
                    <div className="flex justify-between text-brand-600 font-semibold"><span>Deposit due now</span><span>${pricing.deposit_amount}</span></div>
                    <div className="flex justify-between text-gray-500"><span>Balance due on event day</span><span>${pricing.balance_due}</span></div>
                  </div>

                  <div className="flex gap-3">
                    <button onClick={() => setStep('delivery')} className="btn-secondary flex-1">← Back</button>
                    <button onClick={() => submitReservation()} disabled={isPending} className="btn-primary flex-1">
                      {isPending ? 'Processing...' : 'Proceed to Payment →'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar summary */}
            <div className="lg:col-span-1">
              <div className="card p-4 sticky top-24">
                {inflatable.thumbnail_url && (
                  <img src={inflatable.thumbnail_url} alt={inflatable.title} className="w-full aspect-video object-cover rounded-xl mb-4" />
                )}
                <h3 className="font-bold text-gray-900">{inflatable.title}</h3>
                <p className="text-sm text-gray-500 mt-1">{format(new Date(eventDate + 'T12:00:00'), 'MMMM d, yyyy')}</p>
                {pricing && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>Subtotal</span><span>${pricing.subtotal}</span>
                    </div>
                    <div className="flex justify-between font-bold text-gray-900">
                      <span>Total</span><span>${pricing.total_amount}</span>
                    </div>
                    <div className="text-xs text-brand-600 mt-1 font-medium">
                      Deposit: ${pricing.deposit_amount}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
