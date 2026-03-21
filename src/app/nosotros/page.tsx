import Link from 'next/link'

export default function NosotrosPage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-beige via-beige-light to-cream py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <span className="text-8xl block mb-6">👩‍🍳</span>
          <h1 className="text-4xl md:text-5xl font-display font-bold text-brown-dark mb-4">
            Nuestra Historia
          </h1>
          <p className="text-xl text-brown-light max-w-2xl mx-auto">
            Más de 40 años de tradición panadera, horneando con amor en el corazón de la Ciudad de México
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="py-16 bg-cream">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="prose max-w-none">
            <div className="bg-white rounded-3xl border-2 border-beige-dark p-8 md:p-12 space-y-6">
              <h2 className="text-2xl md:text-3xl font-display font-bold text-brown-dark">
                De la cocina de la abuela a tu mesa
              </h2>
              <p className="text-brown-light leading-relaxed text-lg">
                Todo comenzó en los años 70, cuando la abuela Lau empezó a hornear pan en su pequeña cocina
                en la colonia Del Valle. Lo que empezó como un pasatiempo para compartir con vecinos y amigos,
                se convirtió en una tradición familiar que ha perdurado por tres generaciones.
              </p>
              <p className="text-brown-light leading-relaxed text-lg">
                Sus recetas, escritas a mano en un cuaderno amarillento que aún conservamos, son la base
                de todo lo que hacemos. Cada concha, cada cuerno, cada pastel lleva el sello de su cariño
                y dedicación.
              </p>
              <p className="text-brown-light leading-relaxed text-lg">
                Hoy, Mamy Lau sigue siendo un negocio familiar. Nos levantamos cada madrugada para que
                tú disfrutes de pan fresco y calientito. Usamos ingredientes naturales, harinas de calidad
                y las mismas técnicas artesanales que nos enseñó la abuela.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-beige-light">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-display font-bold text-brown-dark text-center mb-12">
            Nuestros Valores
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: '❤️',
                title: 'Hecho con Amor',
                desc: 'Cada pieza de pan lleva el cariño y dedicación de nuestra familia. No es solo pan, es tradición.',
              },
              {
                icon: '🌾',
                title: 'Ingredientes Naturales',
                desc: 'Usamos harinas de calidad, mantequilla real, huevos frescos y frutas de temporada.',
              },
              {
                icon: '👨‍👩‍👧‍👦',
                title: 'Tradición Familiar',
                desc: 'Tres generaciones de panaderos que han perfeccionado cada receta con el paso del tiempo.',
              },
            ].map((v, i) => (
              <div key={i} className="bg-white rounded-2xl p-8 text-center border-2 border-beige-dark">
                <span className="text-5xl block mb-4">{v.icon}</span>
                <h3 className="font-display text-xl font-bold text-brown-dark mb-3">{v.title}</h3>
                <p className="text-brown-light">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-terracotta text-white text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-3xl font-display font-bold mb-4">
            ¿Listo para probar nuestro pan?
          </h2>
          <p className="text-beige mb-8 text-lg">
            Haz tu pedido y recibe pan artesanal directo a tu puerta.
          </p>
          <Link href="/productos" className="bg-white text-terracotta font-bold px-8 py-4 rounded-full hover:bg-beige transition-all text-lg inline-block">
            Ver Productos
          </Link>
        </div>
      </section>
    </div>
  )
}
