import { NextRequest, NextResponse } from 'next/server'
import { loginAdmin } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json()

    if (!email || !password) {
      return NextResponse.json({ error: 'Email y contraseña requeridos' }, { status: 400 })
    }

    const admin = await loginAdmin(email, password)
    if (!admin) {
      return NextResponse.json({ error: 'Credenciales inválidas' }, { status: 401 })
    }

    return NextResponse.json({ success: true, admin })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ error: 'Error en el servidor' }, { status: 500 })
  }
}
