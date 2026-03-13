"""
Django Admin for the reservations app.
"""
from django.contrib import admin
from django.utils.html import format_html
from .models import Reservation, ReservationItem, ReservationAddon, Address


@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):
    list_display = ['street', 'city', 'state', 'zip_code']
    search_fields = ['street', 'city', 'zip_code']


class ReservationItemInline(admin.TabularInline):
    model = ReservationItem
    extra = 0
    readonly_fields = ['inflatable', 'unit_price', 'quantity', 'line_total', 'price_rule_applied']
    can_delete = False


class ReservationAddonInline(admin.TabularInline):
    model = ReservationAddon
    extra = 0
    readonly_fields = ['addon', 'quantity', 'unit_price', 'line_total']
    can_delete = False


@admin.register(Reservation)
class ReservationAdmin(admin.ModelAdmin):
    list_display = [
        'reservation_number', 'customer_full_name', 'event_date',
        'status_badge', 'total_amount', 'amount_paid', 'balance_due', 'created_at'
    ]
    list_filter = ['status', 'event_date', 'event_type']
    search_fields = ['reservation_number', 'customer_email', 'customer_first_name', 'customer_last_name', 'customer_phone']
    readonly_fields = [
        'id', 'reservation_number', 'created_at', 'updated_at', 'hold_until',
        'subtotal', 'delivery_fee', 'addon_total', 'damage_waiver',
        'tax_amount', 'total_amount', 'deposit_amount', 'amount_paid', 'balance_due',
    ]
    ordering = ['-created_at']
    date_hierarchy = 'event_date'
    inlines = [ReservationItemInline, ReservationAddonInline]

    fieldsets = [
        ('Reservation', {
            'fields': ['id', 'reservation_number', 'status', 'hold_until']
        }),
        ('Customer', {
            'fields': ['customer', 'customer_first_name', 'customer_last_name', 'customer_email', 'customer_phone']
        }),
        ('Event', {
            'fields': ['event_date', 'event_start_time', 'event_end_time', 'event_type', 'event_notes']
        }),
        ('Delivery', {
            'fields': ['delivery_address', 'delivery_zone']
        }),
        ('Pricing (read-only)', {
            'fields': ['subtotal', 'delivery_fee', 'addon_total', 'damage_waiver', 'tax_amount', 'total_amount', 'deposit_amount', 'amount_paid', 'balance_due']
        }),
        ('Admin Notes', {
            'fields': ['admin_notes']
        }),
        ('Timestamps', {
            'fields': ['created_at', 'updated_at'],
            'classes': ['collapse']
        }),
    ]

    actions = ['mark_completed', 'mark_cancelled']

    def status_badge(self, obj):
        colors = {
            'draft': '#6b7280',
            'pending_payment': '#f59e0b',
            'reserved': '#3b82f6',
            'partially_paid': '#8b5cf6',
            'paid': '#10b981',
            'cancelled': '#ef4444',
            'refunded': '#f97316',
            'completed': '#1d4ed8',
        }
        color = colors.get(obj.status, '#6b7280')
        return format_html(
            '<span style="background:{};color:white;padding:3px 8px;border-radius:12px;font-size:11px;">{}</span>',
            color, obj.get_status_display()
        )
    status_badge.short_description = 'Status'

    @admin.action(description='Mark selected reservations as Completed')
    def mark_completed(self, request, queryset):
        queryset.update(status=Reservation.Status.COMPLETED)

    @admin.action(description='Mark selected reservations as Cancelled')
    def mark_cancelled(self, request, queryset):
        queryset.update(status=Reservation.Status.CANCELLED)
