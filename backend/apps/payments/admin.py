"""
Django Admin for the payments app.
"""
from django.contrib import admin
from django.utils.html import format_html
from .models import Payment, WebhookEvent


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ['reservation_number', 'payment_type', 'status_badge', 'amount', 'created_at', 'stripe_link']
    list_filter = ['payment_type', 'status']
    search_fields = ['reservation__reservation_number', 'stripe_session_id', 'stripe_payment_intent_id']
    readonly_fields = [
        'reservation', 'payment_type', 'status', 'stripe_session_id',
        'stripe_payment_intent_id', 'stripe_charge_id', 'amount',
        'currency', 'stripe_receipt_url', 'failure_reason', 'created_at', 'updated_at'
    ]
    ordering = ['-created_at']

    def reservation_number(self, obj):
        return obj.reservation.reservation_number
    reservation_number.short_description = 'Reservation'

    def stripe_link(self, obj):
        if obj.stripe_payment_intent_id:
            url = f'https://dashboard.stripe.com/payments/{obj.stripe_payment_intent_id}'
            return format_html('<a href="{}" target="_blank">View in Stripe ↗</a>', url)
        return '—'
    stripe_link.short_description = 'Stripe'

    def status_badge(self, obj):
        colors = {
            'pending': '#f59e0b',
            'succeeded': '#10b981',
            'failed': '#ef4444',
            'refunded': '#f97316',
            'cancelled': '#6b7280',
        }
        color = colors.get(obj.status, '#6b7280')
        return format_html(
            '<span style="background:{};color:white;padding:3px 8px;border-radius:12px;font-size:11px;">{}</span>',
            color, obj.get_status_display()
        )
    status_badge.short_description = 'Status'


@admin.register(WebhookEvent)
class WebhookEventAdmin(admin.ModelAdmin):
    list_display = ['stripe_event_id_short', 'event_type', 'processed', 'processed_at', 'created_at']
    list_filter = ['event_type', 'processed']
    readonly_fields = ['stripe_event_id', 'event_type', 'payload', 'processed', 'processed_at', 'error_message', 'created_at']
    ordering = ['-created_at']

    def stripe_event_id_short(self, obj):
        return obj.stripe_event_id[:30] + '...'
    stripe_event_id_short.short_description = 'Event ID'
