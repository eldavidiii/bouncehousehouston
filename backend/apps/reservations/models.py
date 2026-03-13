"""
Reservation models for Bounce House Houston.
Supports single and multi-item reservations.
"""
import uuid
from django.db import models
from django.conf import settings


def generate_reservation_number():
    """Generate a human-readable reservation number like BHH-2025-XXXXX."""
    from django.utils import timezone
    import random
    import string
    year = timezone.now().year
    suffix = ''.join(random.choices(string.ascii_uppercase + string.digits, k=5))
    return f'BHH-{year}-{suffix}'


class Address(models.Model):
    """Delivery or event address."""
    street = models.CharField(max_length=255)
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=50, default='TX')
    zip_code = models.CharField(max_length=10)
    notes = models.TextField(blank=True, help_text='Gate code, access instructions, etc.')

    class Meta:
        verbose_name = 'Address'
        verbose_name_plural = 'Addresses'

    def __str__(self):
        return f'{self.street}, {self.city}, {self.state} {self.zip_code}'

    @property
    def full_address(self):
        return f'{self.street}, {self.city}, {self.state} {self.zip_code}'


class Reservation(models.Model):
    """
    A customer reservation for one or more inflatables.
    """
    class Status(models.TextChoices):
        DRAFT = 'draft', 'Draft'
        PENDING_PAYMENT = 'pending_payment', 'Pending Payment'
        RESERVED = 'reserved', 'Reserved'
        PARTIALLY_PAID = 'partially_paid', 'Partially Paid'
        PAID = 'paid', 'Paid'
        CANCELLED = 'cancelled', 'Cancelled'
        REFUNDED = 'refunded', 'Refunded'
        COMPLETED = 'completed', 'Completed'

    class EventType(models.TextChoices):
        BACKYARD = 'backyard', 'Backyard Party'
        PARK = 'park', 'Park / Public Venue'
        SCHOOL = 'school', 'School Event'
        CORPORATE = 'corporate', 'Corporate Event'
        CHURCH = 'church', 'Church / Religious'
        OTHER = 'other', 'Other'

    # Identity
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    reservation_number = models.CharField(max_length=20, unique=True, blank=True)

    # Customer info (can be guest or registered user)
    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
        null=True, blank=True, related_name='reservations'
    )
    customer_first_name = models.CharField(max_length=100)
    customer_last_name = models.CharField(max_length=100)
    customer_email = models.EmailField()
    customer_phone = models.CharField(max_length=20)

    # Event details
    event_date = models.DateField()
    event_start_time = models.TimeField()
    event_end_time = models.TimeField()
    event_type = models.CharField(
        max_length=20, choices=EventType.choices, default=EventType.BACKYARD
    )
    event_notes = models.TextField(blank=True, help_text='Notes about the venue or event')

    # Delivery
    delivery_address = models.ForeignKey(
        Address, on_delete=models.PROTECT,
        related_name='reservations', null=True, blank=True
    )
    delivery_zone = models.ForeignKey(
        'pricing.DeliveryZone', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='reservations'
    )

    # Pricing snapshot (computed at checkout, immutable after payment)
    subtotal = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    delivery_fee = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    addon_total = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    damage_waiver = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    tax_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    deposit_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    amount_paid = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    balance_due = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    # Status
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT)

    # Admin notes
    admin_notes = models.TextField(blank=True)

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    hold_until = models.DateTimeField(
        null=True, blank=True,
        help_text='Inventory hold expires at this time for draft reservations'
    )

    class Meta:
        verbose_name = 'Reservation'
        verbose_name_plural = 'Reservations'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.reservation_number} — {self.customer_first_name} {self.customer_last_name} ({self.event_date})'

    def save(self, *args, **kwargs):
        if not self.reservation_number:
            self.reservation_number = generate_reservation_number()
        super().save(*args, **kwargs)

    @property
    def customer_full_name(self):
        return f'{self.customer_first_name} {self.customer_last_name}'

    @property
    def is_active(self):
        return self.status in [
            self.Status.RESERVED,
            self.Status.PARTIALLY_PAID,
            self.Status.PAID,
        ]


class ReservationItem(models.Model):
    """
    A single inflatable line item within a reservation.
    Supports multi-item orders.
    """
    reservation = models.ForeignKey(
        Reservation, on_delete=models.CASCADE, related_name='items'
    )
    inflatable = models.ForeignKey(
        'catalog.Inflatable', on_delete=models.PROTECT, related_name='reservation_items'
    )

    # Pricing snapshot at booking time
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    quantity = models.PositiveIntegerField(default=1)
    price_rule_applied = models.CharField(max_length=100, blank=True)
    line_total = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        verbose_name = 'Reservation Item'
        verbose_name_plural = 'Reservation Items'

    def __str__(self):
        return f'{self.inflatable.title} × {self.quantity}'


class ReservationAddon(models.Model):
    """
    A selected add-on attached to a reservation.
    """
    reservation = models.ForeignKey(
        Reservation, on_delete=models.CASCADE, related_name='addons'
    )
    addon = models.ForeignKey(
        'pricing.Addon', on_delete=models.PROTECT, related_name='reservation_addons'
    )
    quantity = models.PositiveIntegerField(default=1)
    unit_price = models.DecimalField(max_digits=8, decimal_places=2)
    line_total = models.DecimalField(max_digits=8, decimal_places=2)

    class Meta:
        verbose_name = 'Reservation Add-on'
        verbose_name_plural = 'Reservation Add-ons'

    def __str__(self):
        return f'{self.addon.name} × {self.quantity}'
