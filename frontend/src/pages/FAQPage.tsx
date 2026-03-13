import { Helmet } from 'react-helmet-async'
import { ChevronRight } from 'lucide-react'

const FAQ_SECTIONS = [
  {
    title: 'General Questions',
    faqs: [
      { q: 'What areas do you deliver to?', a: 'We serve Greater Houston including Houston proper, Katy, Sugar Land, The Woodlands, Pearland, Baytown, Pasadena, and surrounding areas within approximately 40 miles of central Houston. Check our Service Area page to see if your ZIP code is covered.' },
      { q: 'How far in advance should I book?', a: 'We recommend booking 2-4 weeks in advance for weekend and holiday events. Summer and holiday weekends fill up fast! Last-minute bookings may be available — call us to check.' },
      { q: 'What ages are bounce houses appropriate for?', a: 'Each inflatable has specific age recommendations listed on its product page. Generally, bounce houses are great for ages 3-12, while larger obstacle courses and slides may accommodate teens and adults.' },
    ]
  },
  {
    title: 'Booking & Payments',
    faqs: [
      { q: 'Is a deposit required?', a: 'Yes, a 30% deposit is required to secure your booking. The balance is due on the day of your event, before setup begins.' },
      { q: 'What payment methods do you accept?', a: 'We accept all major credit and debit cards via Stripe (Visa, Mastercard, American Express, Discover). Cash is accepted for the balance on event day.' },
      { q: 'What is your cancellation policy?', a: 'Cancellations made 7+ days before the event receive a full deposit refund. Cancellations within 7 days of the event forfeit the deposit. We will always work with you on rescheduling in case of emergencies.' },
    ]
  },
  {
    title: 'Setup & Delivery',
    faqs: [
      { q: 'How much space is needed for setup?', a: 'Each inflatable has specific dimensions listed on its product page. As a rule, add 5 feet to each dimension for safe clearance. Our team will confirm space requirements when scheduling your delivery.' },
      { q: 'Do I need to be home for delivery?', a: 'Yes, an adult (18+) must be present for delivery, setup, and pickup.' },
      { q: 'Do you need access to power outlets?', a: 'Most inflatables require a standard 20-amp outlet within 50 feet. If you don\'t have access to power (parks, outdoor venues), we offer generator rentals as an add-on.' },
    ]
  },
  {
    title: 'Safety & Weather',
    faqs: [
      { q: 'Are your inflatables safe?', a: 'Absolutely. All of our inflatables are regularly inspected, cleaned, and maintained. We are fully insured and follow all safety guidelines. Adult supervision is required at all times.' },
      { q: 'What happens if it rains?', a: 'Safety is our top priority. If there is lightning or severe weather, we will not set up or will deflate and remove the inflatable. We offer free rescheduling for weather-related cancellations.' },
      { q: 'How do I supervise children on the inflatable?', a: 'An adult must actively supervise children at all times. We provide safety guidelines upon delivery. No flipping, rough play, or overcrowding.' },
    ]
  },
]

export default function FAQPage() {
  return (
    <>
      <Helmet>
        <title>FAQ — Bounce House Houston</title>
        <meta name="description" content="Frequently asked questions about inflatable rentals, booking, delivery, and safety at Bounce House Houston." />
      </Helmet>

      <div className="pt-20 min-h-screen bg-gray-50">
        <section className="bg-gray-900 text-white py-16 text-center">
          <div className="max-w-4xl mx-auto px-4">
            <h1 className="font-display text-4xl font-bold mb-3">Frequently Asked Questions</h1>
            <p className="text-gray-300 text-lg">Everything you need to know about renting from us</p>
          </div>
        </section>

        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-12">
          {FAQ_SECTIONS.map(section => (
            <div key={section.title}>
              <h2 className="font-display text-2xl font-bold text-gray-900 mb-5">{section.title}</h2>
              <div className="space-y-3">
                {section.faqs.map((faq, i) => (
                  <details key={i} className="group card overflow-hidden border border-gray-200">
                    <summary className="flex items-center justify-between px-6 py-4 font-semibold text-gray-800 cursor-pointer hover:bg-gray-50 list-none">
                      {faq.q}
                      <ChevronRight size={18} className="text-gray-400 shrink-0 ml-3 group-open:rotate-90 transition-transform" />
                    </summary>
                    <div className="px-6 pb-5 text-gray-600 text-sm leading-relaxed border-t border-gray-100 pt-3">
                      {faq.a}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          ))}

          <div className="bg-brand-50 border border-brand-200 rounded-2xl p-6 text-center">
            <div className="text-3xl mb-2">📞</div>
            <h3 className="font-display text-xl font-bold text-gray-900 mb-2">Still have questions?</h3>
            <p className="text-gray-600 mb-4">Our team is happy to help! Reach out by phone or email.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a href="tel:7135550100" className="btn-primary">(713) 555-0100</a>
              <a href="mailto:info@bouncehousehouston.com" className="btn-secondary">Email Us</a>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
