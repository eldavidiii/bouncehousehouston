"""
Stripe payment integration for Bounce House Houston.
Handles creating Checkout Sessions and processing webhooks.
"""
import stripe
import json
from decimal import Decimal

from django.conf import settings
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework import status
from django.shortcuts import get_object_or_404

from apps.reservations.models import Reservation
from apps.notifications.service import send_booking_confirmation, send_admin_booking_alert
from .models import Payment, WebhookEvent

stripe.api_key = settings.STRIPE_SECRET_KEY


class CreateCheckoutSessionView(APIView):
    """
    Creates a Stripe Checkout Session for a deposit or full payment.
    POST /api/v1/payments/create-session/

    Request body:
    {
        "reservation_id": "uuid...",
        "payment_type": "deposit"  // or "full"
    }
    """
    permission_classes = [AllowAny]

    def post(self, request):
        reservation_id = request.data.get('reservation_id')
        payment_type = request.data.get('payment_type', 'deposit')

        if not reservation_id:
            return Response({'error': 'reservation_id is required'}, status=status.HTTP_400_BAD_REQUEST)
        if payment_type not in ('deposit', 'full'):
            return Response({'error': 'payment_type must be "deposit" or "full"'}, status=status.HTTP_400_BAD_REQUEST)

        reservation = get_object_or_404(Reservation, id=reservation_id)

        if reservation.status not in (Reservation.Status.PENDING_PAYMENT, Reservation.Status.PARTIALLY_PAID):
            return Response({'error': 'Reservation is not awaiting payment'}, status=status.HTTP_400_BAD_REQUEST)

        if payment_type == 'deposit':
            amount_cents = int(reservation.deposit_amount * 100)
            description = f'Deposit — {reservation.reservation_number}'
        else:
            # Full payment: total minus any already paid amount
            amount_to_charge = reservation.total_amount - reservation.amount_paid
            amount_cents = int(amount_to_charge * 100)
            description = f'Payment in Full — {reservation.reservation_number}'

        frontend_url = settings.FRONTEND_URL

        try:
            session = stripe.checkout.Session.create(
                payment_method_types=['card'],
                mode='payment',
                line_items=[{
                    'price_data': {
                        'currency': 'usd',
                        'unit_amount': amount_cents,
                        'product_data': {
                            'name': f'Bounce House Houston — {reservation.reservation_number}',
                            'description': description,
                        },
                    },
                    'quantity': 1,
                }],
                customer_email=reservation.customer_email,
                metadata={
                    'reservation_id': str(reservation.id),
                    'reservation_number': reservation.reservation_number,
                    'payment_type': payment_type,
                },
                success_url=f'{frontend_url}/booking/success?reservation={reservation.id}',
                cancel_url=f'{frontend_url}/checkout?reservation={reservation.id}&cancelled=true',
                expires_at=int((timezone.now() + timezone.timedelta(minutes=30)).timestamp()),
            )
        except stripe.error.StripeError as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        # Record the pending payment
        Payment.objects.create(
            reservation=reservation,
            payment_type=payment_type,
            status=Payment.PaymentStatus.PENDING,
            stripe_session_id=session.id,
            amount=Decimal(amount_cents) / 100,
        )

        return Response({
            'session_id': session.id,
            'session_url': session.url,
        })


@method_decorator(csrf_exempt, name='dispatch')
class StripeWebhookView(APIView):
    """
    Handles Stripe webhook events.
    IMPORTANT: This endpoint must be excluded from CSRF verification.
    POST /api/v1/payments/webhook/
    """
    permission_classes = [AllowAny]

    def post(self, request):
        payload = request.body
        sig_header = request.META.get('HTTP_STRIPE_SIGNATURE', '')
        webhook_secret = settings.STRIPE_WEBHOOK_SECRET

        try:
            event = stripe.Webhook.construct_event(payload, sig_header, webhook_secret)
        except ValueError:
            return Response({'error': 'Invalid payload'}, status=status.HTTP_400_BAD_REQUEST)
        except stripe.error.SignatureVerificationError:
            return Response({'error': 'Invalid signature'}, status=status.HTTP_400_BAD_REQUEST)

        # Idempotency: skip already-processed events
        if WebhookEvent.objects.filter(stripe_event_id=event['id'], processed=True).exists():
            return Response({'status': 'already processed'})

        # Persist the event
        webhook_event, _ = WebhookEvent.objects.get_or_create(
            stripe_event_id=event['id'],
            defaults={
                'event_type': event['type'],
                'payload': event,
            }
        )

        try:
            if event['type'] == 'checkout.session.completed':
                self._handle_checkout_completed(event['data']['object'])
            elif event['type'] == 'payment_intent.payment_failed':
                self._handle_payment_failed(event['data']['object'])

            webhook_event.processed = True
            webhook_event.processed_at = timezone.now()
            webhook_event.save()

        except Exception as e:
            webhook_event.error_message = str(e)
            webhook_event.save()
            return Response({'error': 'Webhook processing failed'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        return Response({'status': 'ok'})

    def _handle_checkout_completed(self, session):
        reservation_id = session['metadata'].get('reservation_id')
        payment_type = session['metadata'].get('payment_type', 'deposit')

        try:
            reservation = Reservation.objects.get(id=reservation_id)
        except Reservation.DoesNotExist:
            return

        amount_paid = Decimal(session['amount_total']) / 100

        # Update payment record
        Payment.objects.filter(
            stripe_session_id=session['id']
        ).update(
            status=Payment.PaymentStatus.SUCCEEDED,
            stripe_payment_intent_id=session.get('payment_intent', ''),
            stripe_receipt_url=session.get('receipt_url', ''),
        )

        reservation.amount_paid = reservation.amount_paid + amount_paid
        reservation.balance_due = max(Decimal('0.00'), reservation.total_amount - reservation.amount_paid)

        if payment_type == 'deposit':
            reservation.status = Reservation.Status.RESERVED
        else:
            reservation.status = Reservation.Status.PAID

        reservation.save()

        # Send confirmation emails
        try:
            send_booking_confirmation(reservation)
            send_admin_booking_alert(reservation)
        except Exception:
            pass  # Don't fail the webhook if email fails

    def _handle_payment_failed(self, payment_intent):
        # Find and mark payment as failed
        Payment.objects.filter(
            stripe_payment_intent_id=payment_intent['id']
        ).update(
            status=Payment.PaymentStatus.FAILED,
            failure_reason=payment_intent.get('last_payment_error', {}).get('message', ''),
        )
