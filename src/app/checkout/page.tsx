'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCartStore } from '@/store/cart'
import { formatPrice } from '@/lib/utils'
import toast from 'react-hot-toast'

export default function CheckoutPage() {
  const router = useRouter()
  const { items, total, clearCart } = useCartStore()
  const [loading, setLoading] = useState(false)
  const [isPickup, setIsPickup] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    street: '',
    neighborhood: '',
    zipCode: '',
    reference: '',
    deliveryDate: '',
    deliveryTime: '',
    paymentMethod: 'cash',
    notes: '',
  })

  if (items.length === 0) {
    router.push('/carrito')
    return null
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          isPickup,
          items: items.map((i) => ({
            productId: i.id,
            quantity: i.quantity,
            price: i.price,
          })),
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Error al crear el pedido')
      }

      const data = await res.json()
      clearCart()
      router.push(`/pedido-confirmado?orden=${data.orderNumber}`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al procesar el pedido')
    } finally {
      setLoading(false)
    }
  }

  const deliveryFee = isPickup ? 0 : 50
  const grandTotal = total() + deliveryFee

  // Generate date options (next 7 days)
  const dateOptions = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i + 1)
    return d.toISOString().split('T')[0]
  })

  const timeSlots = [
    '09:00 - 11:00',
    '11:00 - 13:00',
    '13:00 - 15:00',
    '15:00 - 17:00',
    '17:00 - 19:00',
  ]

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="text-3xl md:text-4xl font-display font-bold text-brown-dark mb-8">
        Finalizar Pedido
      </h1>

      <form onSubmit={handleSubmit} className="grid md:grid-cols-3 gap-8">
        {/* Form */}
        <div className="md:col-span-2 space-y-6">
          {/* Contact */}
          <div className="bg-white rounded-2xl border-2 border-beige-dark p-6">
            <h2 className="font-display text-xl font-bold text-brown-dark mb-4">Datos de Contacto</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-brown mb-1">Nombre completo *</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-xl border-2 border-beige-dark focus:border-mustard focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-brown mb-1">Teléfono *</label>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  type="tel"
                  className="w-full px-4 py-3 rounded-xl border-2 border-beige-dark focus:border-mustard focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-brown mb-1">Correo electrónico *</label>
                <input
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  type="email"
                  className="w-full px-4 py-3 rounded-xl border-2 border-beige-dark focus:border-mustard focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Delivery method */}
          <div className="bg-white rounded-2xl border-2 border-beige-dark p-6">
            <h2 className="font-display text-xl font-bold text-brown-dark mb-4">Método de Entrega</h2>
            <div className="flex gap-4 mb-4">
              <button
                type="button"
                onClick={() => setIsPickup(false)}
                className={`flex-1 py-3 rounded-xl font-medium border-2 transition-all ${
                  !isPickup ? 'bg-terracotta text-white border-terracotta' : 'border-beige-dark text-brown hover:border-mustard'
                }`}
              >
                🚚 Entrega a Domicilio
              </button>
              <button
                type="button"
                onClick={() => setIsPickup(true)}
                className={`flex-1 py-3 rounded-xl font-medium border-2 transition-all ${
                  isPickup ? 'bg-terracotta text-white border-terracotta' : 'border-beige-dark text-brown hover:border-mustard'
                }`}
              >
                🏪 Recoger en Tienda
              </button>
            </div>

            {!isPickup && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-brown mb-1">Calle y número *</label>
                  <input
                    name="street"
                    value={form.street}
                    onChange={handleChange}
                    required={!isPickup}
                    className="w-full px-4 py-3 rounded-xl border-2 border-beige-dark focus:border-mustard focus:outline-none"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-brown mb-1">Colonia *</label>
                    <input
                      name="neighborhood"
                      value={form.neighborhood}
                      onChange={handleChange}
                      required={!isPickup}
                      className="w-full px-4 py-3 rounded-xl border-2 border-beige-dark focus:border-mustard focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-brown mb-1">Código Postal *</label>
                    <input
                      name="zipCode"
                      value={form.zipCode}
                      onChange={handleChange}
                      required={!isPickup}
                      maxLength={5}
                      className="w-full px-4 py-3 rounded-xl border-2 border-beige-dark focus:border-mustard focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-brown mb-1">Referencia</label>
                  <input
                    name="reference"
                    value={form.reference}
                    onChange={handleChange}
                    placeholder="Ej: Edificio azul, portón negro..."
                    className="w-full px-4 py-3 rounded-xl border-2 border-beige-dark focus:border-mustard focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Date & Time */}
          <div className="bg-white rounded-2xl border-2 border-beige-dark p-6">
            <h2 className="font-display text-xl font-bold text-brown-dark mb-4">
              {isPickup ? 'Fecha y Hora de Recolección' : 'Fecha y Hora de Entrega'}
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-brown mb-1">Fecha *</label>
                <select
                  name="deliveryDate"
                  value={form.deliveryDate}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-xl border-2 border-beige-dark focus:border-mustard focus:outline-none"
                >
                  <option value="">Seleccionar fecha</option>
                  {dateOptions.map((d) => (
                    <option key={d} value={d}>
                      {new Date(d + 'T12:00:00').toLocaleDateString('es-MX', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                      })}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-brown mb-1">Horario *</label>
                <select
                  name="deliveryTime"
                  value={form.deliveryTime}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-xl border-2 border-beige-dark focus:border-mustard focus:outline-none"
                >
                  <option value="">Seleccionar horario</option>
                  {timeSlots.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Payment */}
          <div className="bg-white rounded-2xl border-2 border-beige-dark p-6">
            <h2 className="font-display text-xl font-bold text-brown-dark mb-4">Método de Pago</h2>
            <div className="space-y-3">
              <label className="flex items-center gap-3 p-3 rounded-xl border-2 border-beige-dark has-[:checked]:border-mustard cursor-pointer">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cash"
                  checked={form.paymentMethod === 'cash'}
                  onChange={handleChange}
                  className="accent-terracotta"
                />
                <span className="font-medium">💵 Efectivo al recibir</span>
              </label>
              <label className="flex items-center gap-3 p-3 rounded-xl border-2 border-beige-dark has-[:checked]:border-mustard cursor-pointer">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="transfer"
                  checked={form.paymentMethod === 'transfer'}
                  onChange={handleChange}
                  className="accent-terracotta"
                />
                <span className="font-medium">🏦 Transferencia bancaria</span>
              </label>
            </div>
            {form.paymentMethod === 'transfer' && (
              <div className="mt-4 p-4 bg-beige-light rounded-xl text-sm text-brown">
                <p className="font-bold mb-1">Datos para transferencia:</p>
                <p>Banco: BBVA</p>
                <p>CLABE: 012345678901234567</p>
                <p>Nombre: Panadería Mamy Lau</p>
                <p className="mt-2 text-brown-light italic">Envía tu comprobante por WhatsApp al 55 1234 5678</p>
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="bg-white rounded-2xl border-2 border-beige-dark p-6">
            <h2 className="font-display text-xl font-bold text-brown-dark mb-4">Notas del Pedido</h2>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows={3}
              placeholder="¿Alguna indicación especial?"
              className="w-full px-4 py-3 rounded-xl border-2 border-beige-dark focus:border-mustard focus:outline-none resize-none"
            />
          </div>
        </div>

        {/* Order Summary */}
        <div className="md:col-span-1">
          <div className="bg-white rounded-2xl border-2 border-beige-dark p-6 sticky top-24">
            <h2 className="font-display text-xl font-bold text-brown-dark mb-4">Resumen</h2>
            <div className="space-y-3 mb-4">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-brown">
                    {item.name} x{item.quantity}
                  </span>
                  <span className="font-medium text-brown-dark">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <hr className="border-beige-dark my-4" />
            <div className="flex justify-between text-sm mb-2">
              <span className="text-brown-light">Subtotal</span>
              <span>{formatPrice(total())}</span>
            </div>
            <div className="flex justify-between text-sm mb-4">
              <span className="text-brown-light">Envío</span>
              <span>{isPickup ? 'Gratis' : formatPrice(deliveryFee)}</span>
            </div>
            <hr className="border-beige-dark my-4" />
            <div className="flex justify-between text-lg font-bold mb-6">
              <span className="text-brown-dark">Total</span>
              <span className="text-terracotta">{formatPrice(grandTotal)}</span>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full text-lg py-4 disabled:opacity-50"
            >
              {loading ? 'Procesando...' : 'Confirmar Pedido'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
