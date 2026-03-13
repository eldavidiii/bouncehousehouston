import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'

export default function Layout() {
  const { pathname } = useLocation()

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar transparent={pathname === '/'} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
