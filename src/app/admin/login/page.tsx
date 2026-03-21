'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Error de autenticación')
      }

      toast.success('Bienvenido')
      router.push('/admin/dashboard')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-terracotta rounded-full flex items-center justify-center text-white text-2xl font-bold font-display mx-auto mb-4">
            M
          </div>
          <h1 className="text-3xl font-display font-bold text-brown-dark">
            Panel de Administración
          </h1>
          <p className="text-brown-light mt-2">Panadería Mamy Lau</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border-2 border-beige-dark p-8">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-brown mb-1">Correo electrónico</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border-2 border-beige-dark focus:border-mustard focus:outline-none"
                placeholder="admin@mamylau.mx"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-brown mb-1">Contraseña</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border-2 border-beige-dark focus:border-mustard focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 text-lg disabled:opacity-50"
            >
              {loading ? 'Ingresando...' : 'Iniciar Sesión'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
