"""
Payment models for Bounce House Houston.
Tracks Stripe sessions, payment records, and webhook events.
"""
from django.db import models


class Payment(models.Model):
    """
    A payment record associated with a reservation.
    A reservation may have multiple payments (deposit + balance).
    """
    class PaymentType(models.TextChoices):
        DEPOSIT = 'deposit', 'Deposit'
        BALANCE = 'balance', 'Balance'
        FULL = 'full', 'Full Payment'
        REFUND = 'refund', 'Refund'

    class PaymentStatus(models.TextChoices):
        PENDING = 'pending', 'Pending'
        SUCCEEDED = 'succeeded', 'Succeeded'
        FAILED = 'failed', 'Failed'
        REFUNDED = 'refunded', 'Refunded'
        CANCELLED = 'cancelled', 'Cancelled'

    reservation = models.ForeignKey(
        'reservations.Reservation', on_delete=models.PROTECT,
        related_name='payments'
    )
    payment_type = models.CharField(max_length=20, choices=PaymentType.choices)
    status = models.CharField(max_length=20, choices=PaymentStatus.choices, default=PaymentStatus.PENDING)

    # Stripe identifiers
    stripe_session_id = models.CharField(max_length=255, blank=True, db_index=True)
    stripe_payment_intent_id = models.CharField(max_length=255, blank=True, db_index=True)
    stripe_charge_id = models.CharField(max_length=255, blank=True)

    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default='usd')

    # Useful for debugging / admin
    stripe_receipt_url = models.URLField(blank=True)
    failure_reason = models.CharField(max_length=500, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Payment'
        verbose_name_plural = 'Payments'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.get_payment_type_display()} — ${self.amount} ({self.status})'


class WebhookEvent(models.Model):
    """
    Persisted Stripe webhook events for idempotency and audit.
    """
    stripe_event_id = models.CharField(max_length=255, unique=True, db_index=True)
    event_type = models.CharField(max_length=100)
    payload = models.JSONField()
    processed = models.BooleanField(default=False)
    processed_at = models.DateTimeField(null=True, blank=True)
    error_message = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Webhook Event'
        verbose_name_plural = 'Webhook Events'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.event_type} — {self.stripe_event_id[:20]}...'
