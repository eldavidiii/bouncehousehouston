"""
Django Admin for the pricing app.
"""
from django.contrib import admin
from .models import PricingRule, BlackoutDate, MaintenanceBlock, DeliveryZone, Addon


@admin.register(PricingRule)
class PricingRuleAdmin(admin.ModelAdmin):
    list_display = ['name', 'rule_type', 'inflatable', 'value_type', 'value', 'priority', 'is_active']
    list_filter = ['rule_type', 'value_type', 'is_active']
    list_editable = ['is_active', 'priority']
    search_fields = ['name', 'inflatable__title']
    raw_id_fields = ['inflatable']


@admin.register(BlackoutDate)
class BlackoutDateAdmin(admin.ModelAdmin):
    list_display = ['date', 'inflatable', 'reason', 'notes']
    list_filter = ['reason', 'date']
    search_fields = ['inflatable__title', 'notes']
    raw_id_fields = ['inflatable']
    ordering = ['date']
    date_hierarchy = 'date'


@admin.register(MaintenanceBlock)
class MaintenanceBlockAdmin(admin.ModelAdmin):
    list_display = ['inflatable', 'start_date', 'end_date', 'notes']
    search_fields = ['inflatable__title']
    raw_id_fields = ['inflatable']
    ordering = ['start_date']


@admin.register(DeliveryZone)
class DeliveryZoneAdmin(admin.ModelAdmin):
    list_display = ['name', 'delivery_fee', 'zip_count', 'is_active', 'distance_description']
    list_editable = ['is_active']
    search_fields = ['name', 'distance_description']

    def zip_count(self, obj):
        return len(obj.zip_codes)
    zip_count.short_description = 'ZIP Codes'


@admin.register(Addon)
class AddonAdmin(admin.ModelAdmin):
    list_display = ['name', 'price', 'sort_order', 'is_active']
    list_editable = ['price', 'sort_order', 'is_active']
    prepopulated_fields = {'slug': ('name',)}
