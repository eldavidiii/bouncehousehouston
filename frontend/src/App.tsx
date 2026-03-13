import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from '@/components/Layout'
import HomePage from '@/pages/HomePage'
import CatalogPage from '@/pages/CatalogPage'
import InflatableDetailPage from '@/pages/InflatableDetailPage'
import BookingPage from '@/pages/BookingPage'
import CheckoutPage from '@/pages/CheckoutPage'
import BookingSuccessPage from '@/pages/BookingSuccessPage'
import ContactPage from '@/pages/ContactPage'
import ServiceAreaPage from '@/pages/ServiceAreaPage'
import FAQPage from '@/pages/FAQPage'
import PoliciesPage from '@/pages/PoliciesPage'
import NotFoundPage from '@/pages/NotFoundPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="catalog" element={<CatalogPage />} />
          <Route path="catalog/:category" element={<CatalogPage />} />
          <Route path="inflatable/:slug" element={<InflatableDetailPage />} />
          <Route path="book/:slug" element={<BookingPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="booking/success" element={<BookingSuccessPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="service-area" element={<ServiceAreaPage />} />
          <Route path="faq" element={<FAQPage />} />
          <Route path="policies" element={<PoliciesPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
