import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-brown-dark text-beige">
      {/* Decorative top border */}
      <div className="h-2 bg-mustard" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-terracotta rounded-full flex items-center justify-center text-white text-lg font-bold font-display">
                M
              </div>
              <span className="text-xl font-display font-bold text-white">
                Mamy Lau
              </span>
            </div>
            <p className="text-beige-dark text-sm leading-relaxed">
              Pan artesanal hecho con amor, tradición y los mejores ingredientes.
              Desde nuestra familia para la tuya.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-mustard font-display text-lg mb-4">Menú</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/productos" className="hover:text-mustard transition-colors">Productos</Link></li>
              <li><Link href="/nosotros" className="hover:text-mustard transition-colors">Nosotros</Link></li>
              <li><Link href="/contacto" className="hover:text-mustard transition-colors">Contacto</Link></li>
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="text-mustard font-display text-lg mb-4">Información</h4>
            <ul className="space-y-2 text-sm">
              <li>Lun - Sáb: 7:00 - 20:00</li>
              <li>Domingo: 8:00 - 15:00</li>
              <li>Entrega a domicilio CDMX</li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-mustard font-display text-lg mb-4">Contacto</h4>
            <ul className="space-y-2 text-sm">
              <li>📞 55 1234 5678</li>
              <li>📧 hola@mamylau.mx</li>
              <li>📍 Col. Del Valle, CDMX</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-brown-light mt-8 pt-6 text-center text-sm text-beige-dark">
          <p>© {new Date().getFullYear()} Panadería Mamy Lau. Todos los derechos reservados.</p>
          <p className="mt-1">Hecho con ❤️ en Ciudad de México</p>
        </div>
      </div>
    </footer>
  )
}
