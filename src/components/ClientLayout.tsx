'use client'

import { usePathname } from 'next/navigation'
import { Toaster } from 'react-hot-toast'
import Navbar from './Navbar'
import Footer from './Footer'

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isAdmin = pathname.startsWith('/admin')

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#6B4423',
            color: '#FFF5E6',
            borderRadius: '1rem',
          },
        }}
      />
      {!isAdmin && <Navbar />}
      <main className="flex-1">{children}</main>
      {!isAdmin && <Footer />}
    </>
  )
}
