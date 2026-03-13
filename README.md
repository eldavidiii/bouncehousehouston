# Bounce House Houston

Production-ready inflatable rental web application for Greater Houston.

## Stack

| Layer | Tech |
|---|---|
| Backend | Django 5.1, Django REST Framework, PostgreSQL |
| Frontend | React 18, TypeScript, Vite 5, Tailwind CSS 3 |
| Payments | Stripe Checkout + Webhooks |
| Storage | AWS S3 (production) / SQLite + local (dev) |
| Email | Django email (console in dev, SendGrid/SES in prod) |
| Task Queue | Celery + Redis (optional for async emails) |

## Quick Start (Local Dev)

### Prerequisites
- Python 3.12+
- Node 20+
- (Optional) PostgreSQL, Redis for full stack

### Backend

```bash
# Create & activate virtualenv
python -m venv venv
.\venv\Scripts\activate   # Windows
source venv/bin/activate  # Mac/Linux

# Install dependencies
cd backend
pip install -r requirements.txt

# Run migrations (SQLite by default in dev)
python manage.py migrate

# Create superuser for Admin panel
python manage.py createsuperuser

# Load sample catalog data
python manage.py seed_data

# Run development server
python manage.py runserver
```

Backend will be running at **http://localhost:8000**
Admin panel at **http://localhost:8000/admin/**

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend will be running at **http://localhost:5173**
The Vite dev server automatically proxies `/api` and `/media` requests to Django.

### Docker Compose (Full Stack)

```bash
cp .env.example .env
# Edit .env with your Stripe keys and other settings
docker-compose up --build
```

## Environment Variables

Copy `.env.example` to `.env` and fill in:

| Variable | Description |
|---|---|
| `SECRET_KEY` | Django secret key |
| `DATABASE_URL` | PostgreSQL connection string |
| `STRIPE_PUBLISHABLE_KEY` | Stripe test publishable key |
| `STRIPE_SECRET_KEY` | Stripe test secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `AWS_ACCESS_KEY_ID` | AWS credentials (for S3 media) |
| `AWS_SECRET_ACCESS_KEY` | AWS credentials (for S3 media) |
| `AWS_STORAGE_BUCKET_NAME` | S3 bucket name |
| `ADMIN_EMAIL` | Admin notification email |
| `DEFAULT_FROM_EMAIL` | Sender email address |

## Testing

```bash
cd backend
pytest apps/ -v
```

## Project Structure

```
bouncehousehouston/
├── backend/
│   ├── apps/
│   │   ├── catalog/          # Inflatables, categories, media
│   │   ├── pricing/          # Pricing engine, availability, zones, addons
│   │   ├── reservations/     # Reservation lifecycle
│   │   ├── payments/         # Stripe integration
│   │   ├── notifications/    # Email service
│   │   └── users/            # Custom user model
│   ├── config/               # Django settings (base/local/production)
│   └── templates/emails/     # Email templates
├── frontend/
│   └── src/
│       ├── api/              # Typed API client
│       ├── components/       # Navbar, Footer, ProductCard, Layout
│       ├── pages/            # All page components
│       └── types/            # TypeScript type definitions
└── docker-compose.yml
```

## Key Features

- 📅 **Real-time availability calendar** — per-inflatable date picker with live availability status
- 💰 **Dynamic pricing engine** — weekday/weekend/holiday/seasonal adjustments
- 🛒 **3-step booking flow** — customer info → delivery address → review → Stripe payment
- 💳 **Stripe payments** — deposit (30%) or full payment via Stripe Checkout
- 📦 **Add-ons & damage waiver** — generators, concessions, damage protection
- 📍 **ZIP-based delivery zones** — automated delivery fee calculation by area
- 📧 **Email notifications** — booking confirmation + admin alerts
- 🛡️ **Django Admin** — full inventory, reservation, and payment management
- 🔍 **SEO ready** — meta tags, Open Graph, and JSON-LD LocalBusiness schema
- 🚀 **Docker ready** — full `docker-compose.yml` for one-command deployment

## Stripe Setup

1. Create a Stripe account at [stripe.com](https://stripe.com)
2. Get test keys from Dashboard → Developers → API Keys
3. Set up a webhook: Dashboard → Developers → Webhooks → Add endpoint
   - Endpoint URL: `https://your-domain.com/api/v1/payments/webhook/`
   - Events: `checkout.session.completed`, `payment_intent.payment_failed`
4. Copy the webhook signing secret to `STRIPE_WEBHOOK_SECRET`

For local testing, use the [Stripe CLI](https://stripe.com/docs/stripe-cli):
```bash
stripe listen --forward-to localhost:8000/api/v1/payments/webhook/
```
