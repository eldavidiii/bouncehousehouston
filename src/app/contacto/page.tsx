export default function ContactoPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-5xl font-display font-bold text-brown-dark mb-3">
          Contáctanos
        </h1>
        <p className="text-brown-light text-lg">
          Estamos para servirte. ¡No dudes en escribirnos!
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Contact Info */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border-2 border-beige-dark p-6">
            <h2 className="font-display text-xl font-bold text-brown-dark mb-4">Información</h2>
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <span className="text-2xl">📍</span>
                <div>
                  <h3 className="font-bold text-brown-dark">Dirección</h3>
                  <p className="text-brown-light">Col. Del Valle, Ciudad de México, CDMX</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="text-2xl">📞</span>
                <div>
                  <h3 className="font-bold text-brown-dark">Teléfono / WhatsApp</h3>
                  <p className="text-brown-light">55 1234 5678</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="text-2xl">📧</span>
                <div>
                  <h3 className="font-bold text-brown-dark">Correo Electrónico</h3>
                  <p className="text-brown-light">hola@mamylau.mx</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border-2 border-beige-dark p-6">
            <h2 className="font-display text-xl font-bold text-brown-dark mb-4">Horario</h2>
            <div className="space-y-2 text-brown-light">
              <div className="flex justify-between">
                <span>Lunes a Viernes</span>
                <span className="font-bold text-brown-dark">7:00 - 20:00</span>
              </div>
              <div className="flex justify-between">
                <span>Sábado</span>
                <span className="font-bold text-brown-dark">7:00 - 20:00</span>
              </div>
              <div className="flex justify-between">
                <span>Domingo</span>
                <span className="font-bold text-brown-dark">8:00 - 15:00</span>
              </div>
            </div>
          </div>

          <div className="bg-beige-light rounded-2xl p-6">
            <h2 className="font-display text-xl font-bold text-brown-dark mb-2">Pedidos Especiales</h2>
            <p className="text-brown-light">
              ¿Necesitas un pastel personalizado o un pedido grande?
              Contáctanos con al menos 48 horas de anticipación y te ayudamos
              a crear algo especial.
            </p>
          </div>
        </div>

        {/* FAQ */}
        <div className="bg-white rounded-2xl border-2 border-beige-dark p-6">
          <h2 className="font-display text-xl font-bold text-brown-dark mb-6">Preguntas Frecuentes</h2>
          <div className="space-y-6">
            {[
              {
                q: '¿Hacen entregas a domicilio?',
                a: 'Sí, entregamos en las principales zonas de la CDMX. El costo de envío varía según tu ubicación.',
              },
              {
                q: '¿Cuál es el pedido mínimo?',
                a: 'El pedido mínimo para entrega a domicilio es de $100 MXN. No hay mínimo para recoger en tienda.',
              },
              {
                q: '¿Con cuánta anticipación debo pedir?',
                a: 'Para pan y galletas, puedes pedir con un día de anticipación. Para pasteles personalizados, te recomendamos al menos 48 horas.',
              },
              {
                q: '¿Qué métodos de pago aceptan?',
                a: 'Aceptamos efectivo al recibir y transferencia bancaria. Pronto habilitaremos pagos con tarjeta.',
              },
              {
                q: '¿Puedo personalizar mi pastel?',
                a: '¡Por supuesto! Contáctanos por WhatsApp y platícanos tu idea. Hacemos pasteles para cumpleaños, bodas y toda ocasión.',
              },
              {
                q: '¿Tienen opciones sin gluten o veganas?',
                a: 'Actualmente estamos trabajando en ampliar nuestro menú con opciones especiales. ¡Contáctanos para más información!',
              },
            ].map((faq, i) => (
              <div key={i}>
                <h3 className="font-bold text-brown-dark mb-1">{faq.q}</h3>
                <p className="text-brown-light text-sm">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
