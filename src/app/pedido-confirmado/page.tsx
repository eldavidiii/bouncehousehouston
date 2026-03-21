'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { CheckCircle } from 'lucide-react'
import { Suspense } from 'react'

function OrderConfirmedContent() {
  const searchParams = useSearchParams()
  const orderNumber = searchParams.get('orden')

  return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <div className="text-green-500 flex justify-center mb-6">
        <CheckCircle size={80} />
      </div>
      <h1 className="text-3xl md:text-4xl font-display font-bold text-brown-dark mb-4">
        ¡Pedido Confirmado!
      </h1>
      {orderNumber && (
        <p className="text-xl text-terracotta font-bold mb-4">
          Número de orden: {orderNumber}
        </p>
      )}
      <p className="text-brown-light text-lg mb-2">
        Gracias por tu pedido. Te contactaremos pronto para confirmar los detalles.
      </p>
      <p className="text-brown-light mb-8">
        Si tienes alguna duda, contáctanos por WhatsApp al <strong>55 1234 5678</strong>
      </p>

      <div className="bg-beige-light rounded-2xl p-6 mb-8 text-left">
        <h3 className="font-display font-bold text-brown-dark mb-3">¿Qué sigue?</h3>
        <ol className="space-y-2 text-brown-light">
          <li>1. Recibirás una confirmación por correo electrónico</li>
          <li>2. Nuestro equipo preparará tu pedido con cariño</li>
          <li>3. Te avisaremos cuando tu pedido esté en camino</li>
          <li>4. ¡Disfruta tu pan artesanal!</li>
        </ol>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link href="/productos" className="btn-primary px-8 py-4">
          Seguir Comprando
        </Link>
        <Link href="/" className="btn-secondary px-8 py-4">
          Ir al Inicio
        </Link>
      </div>
    </div>
  )
}

export default function PedidoConfirmadoPage() {
  return (
    <Suspense fallback={<div className="max-w-2xl mx-auto px-4 py-20 text-center"><p>Cargando...</p></div>}>
      <OrderConfirmedContent />
    </Suspense>
  )
}
