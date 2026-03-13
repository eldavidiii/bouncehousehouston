import { Helmet } from 'react-helmet-async'

export default function PoliciesPage() {
  return (
    <>
      <Helmet>
        <title>Policies & Terms — Bounce House Houston</title>
      </Helmet>

      <div className="pt-20 min-h-screen bg-gray-50">
        <section className="bg-gray-900 text-white py-12 text-center">
          <div className="max-w-4xl mx-auto px-4">
            <h1 className="font-display text-4xl font-bold">Policies & Terms of Service</h1>
          </div>
        </section>

        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 prose prose-gray max-w-none">
          <h2>Rental Agreement</h2>
          <p>By booking with Bounce House Houston, you agree to these terms. These policies exist to ensure safety and a great experience for everyone.</p>

          <h2>Booking & Deposits</h2>
          <ul>
            <li>A 30% non-refundable deposit is required to confirm your reservation.</li>
            <li>The remaining balance is due on the day of delivery, before setup begins.</li>
            <li>We accept all major credit cards, debit cards, and cash for the balance.</li>
          </ul>

          <h2>Cancellation Policy</h2>
          <ul>
            <li><strong>7+ days before event:</strong> Full deposit refund.</li>
            <li><strong>3–6 days before event:</strong> Deposit converted to a rescheduling credit valid for 6 months.</li>
            <li><strong>Less than 3 days:</strong> Deposit is forfeited. We understand emergencies happen — please call us.</li>
          </ul>

          <h2>Weather Policy</h2>
          <p>In the event of lightning, sustained winds over 25 mph, or severe weather, we reserve the right to cancel or terminate the rental for safety. In these cases, a full refund or free reschedule is provided.</p>

          <h2>Safety Rules</h2>
          <ul>
            <li>Adult supervision is required at all times.</li>
            <li>No shoes, sharp objects, food/drinks, or silly string inside the inflatable.</li>
            <li>Do not overcrowd — follow capacity limits listed on each product.</li>
            <li>Do not use when wet unless the unit is rated for wet use.</li>
          </ul>

          <h2>Damage Policy</h2>
          <p>The renter is responsible for any damage caused by improper use or negligence. Normal wear and tear is expected. Damage beyond normal use will be assessed and billed to the renter. Optional Damage Waiver covers accidental damage.</p>

          <h2>Privacy Policy</h2>
          <p>We collect only the information necessary to complete your booking (name, email, phone, address). We do not sell or share your personal information. Payment processing is handled securely by Stripe — we never store card numbers.</p>

          <h2>Contact</h2>
          <p>Questions about our policies? <a href="tel:7135550100">(713) 555-0100</a> or <a href="mailto:info@bouncehousehouston.com">info@bouncehousehouston.com</a></p>
        </div>
      </div>
    </>
  )
}
