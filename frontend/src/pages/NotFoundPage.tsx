import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'

export default function NotFoundPage() {
  return (
    <>
      <Helmet><title>Page Not Found — Bounce House Houston</title></Helmet>
      <div className="min-h-screen bg-gray-50 flex items-center justify-center text-center px-4 pt-20">
        <div>
          <div className="text-8xl mb-6">🎪</div>
          <h1 className="font-display text-5xl font-bold text-gray-900 mb-3">404</h1>
          <h2 className="text-2xl font-semibold text-gray-700 mb-3">Page Not Found</h2>
          <p className="text-gray-500 mb-8">Looks like this page bounced away. Let's get you back on track!</p>
          <div className="flex gap-4 justify-center">
            <Link to="/" className="btn-primary">Go Home</Link>
            <Link to="/catalog" className="btn-secondary">Browse Inflatables</Link>
          </div>
        </div>
      </div>
    </>
  )
}
