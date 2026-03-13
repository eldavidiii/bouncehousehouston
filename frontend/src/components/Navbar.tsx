import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { clsx } from 'clsx'
import { Menu, X, Phone } from 'lucide-react'

interface NavbarProps {
  transparent?: boolean
}

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Browse', href: '/catalog' },
  { label: 'Service Area', href: '/service-area' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Contact', href: '/contact' },
]

export default function Navbar({ transparent = false }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const isTransparent = transparent && !scrolled && !isOpen

  return (
    <header
      className={clsx(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        isTransparent ? 'bg-transparent' : 'bg-white shadow-md'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl">🎪</span>
            <div>
              <div className={clsx('font-display font-bold text-lg leading-tight', isTransparent ? 'text-white' : 'text-gray-900')}>
                Bounce House
              </div>
              <div className={clsx('text-xs font-medium leading-tight', isTransparent ? 'text-orange-200' : 'text-brand-500')}>
                HOUSTON
              </div>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map(link => (
              <Link
                key={link.href}
                to={link.href}
                className={clsx(
                  'font-medium text-sm transition-colors',
                  isTransparent ? 'text-white/90 hover:text-white' : 'text-gray-600 hover:text-brand-600',
                  pathname === link.href && (isTransparent ? 'text-white' : 'text-brand-600')
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* CTA */}
          <div className="hidden md:flex items-center gap-3">
            <a
              href="tel:7135550100"
              className={clsx('flex items-center gap-1.5 font-medium text-sm', isTransparent ? 'text-white/90' : 'text-gray-600')}
            >
              <Phone size={16} />
              (713) 555-0100
            </a>
            <Link to="/catalog" className="btn-primary py-2 px-5 text-sm">
              Book Now
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            className={clsx('md:hidden p-2 rounded-lg', isTransparent ? 'text-white' : 'text-gray-700')}
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-t shadow-lg animate-slide-up">
          <div className="px-4 py-4 space-y-3">
            {navLinks.map(link => (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setIsOpen(false)}
                className={clsx(
                  'block py-2 font-medium text-gray-700 hover:text-brand-600',
                  pathname === link.href && 'text-brand-600'
                )}
              >
                {link.label}
              </Link>
            ))}
            <Link to="/catalog" onClick={() => setIsOpen(false)} className="btn-primary w-full mt-2">
              Book Now
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
