import { Link } from 'react-router-dom'
import { Phone, Mail, MapPin, Facebook, Instagram } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🎪</span>
              <div>
                <div className="font-display font-bold text-lg text-white leading-tight">Bounce House</div>
                <div className="text-xs text-brand-400 leading-tight">HOUSTON</div>
              </div>
            </div>
            <p className="text-sm text-gray-400 mb-4">
              Making Houston's parties unforgettable since 2015. Premium inflatables, professional service, online booking.
            </p>
            <div className="flex gap-3">
              <a href="#" className="p-2 bg-gray-800 rounded-lg hover:bg-brand-600 transition-colors" aria-label="Facebook">
                <Facebook size={18} />
              </a>
              <a href="#" className="p-2 bg-gray-800 rounded-lg hover:bg-brand-600 transition-colors" aria-label="Instagram">
                <Instagram size={18} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              {[
                ['Browse Inflatables', '/catalog'],
                ['Water Slides', '/catalog/water-slides'],
                ['Combo Units', '/catalog/combo-units'],
                ['Obstacle Courses', '/catalog/obstacle-courses'],
                ['Generators & Add-ons', '/catalog'],
              ].map(([label, href]) => (
                <li key={href}>
                  <Link to={href} className="hover:text-brand-400 transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h3 className="text-white font-semibold mb-4">Information</h3>
            <ul className="space-y-2 text-sm">
              {[
                ['Service Area', '/service-area'],
                ['FAQ', '/faq'],
                ['Contact Us', '/contact'],
                ['Policies & Terms', '/policies'],
                ['Privacy Policy', '/policies'],
              ].map(([label, href]) => (
                <li key={label}>
                  <Link to={href} className="hover:text-brand-400 transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Contact</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <Phone size={16} className="text-brand-400 shrink-0" />
                <a href="tel:7135550100" className="hover:text-brand-400">(713) 555-0100</a>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={16} className="text-brand-400 shrink-0" />
                <a href="mailto:info@bouncehousehouston.com" className="hover:text-brand-400">info@bouncehousehouston.com</a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin size={16} className="text-brand-400 shrink-0 mt-0.5" />
                <span>Serving Greater Houston, TX</span>
              </li>
            </ul>

            <div className="mt-4 text-xs text-gray-500">
              <div className="font-medium text-gray-400 mb-1">Hours</div>
              <div>Mon–Fri: 9 AM – 6 PM</div>
              <div>Sat–Sun: 8 AM – 8 PM</div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col md:flex-row justify-between items-center gap-3 text-xs text-gray-500">
          <p>© 2025 Bounce House Houston. All rights reserved.</p>
          <div className="flex gap-4">
            <Link to="/policies" className="hover:text-gray-300">Terms of Service</Link>
            <Link to="/policies" className="hover:text-gray-300">Privacy Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
