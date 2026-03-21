import { cookies } from 'next/headers'
import { prisma } from './prisma'
import bcrypt from 'bcryptjs'

const SESSION_COOKIE = 'admin_session'

export async function loginAdmin(email: string, password: string) {
  const admin = await prisma.adminUser.findUnique({ where: { email } })
  if (!admin) return null

  const valid = await bcrypt.compare(password, admin.password)
  if (!valid) return null

  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, admin.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
  })

  return { id: admin.id, name: admin.name, email: admin.email }
}

export async function getAdmin() {
  const cookieStore = await cookies()
  const sessionId = cookieStore.get(SESSION_COOKIE)?.value
  if (!sessionId) return null

  const admin = await prisma.adminUser.findUnique({ where: { id: sessionId } })
  if (!admin) return null

  return { id: admin.id, name: admin.name, email: admin.email }
}

export async function logoutAdmin() {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE)
}
