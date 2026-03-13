"""
Pricing models: rules, blackout dates, maintenance blocks, delivery zones, add-ons.
"""
from django.db import models
from django.utils import timezone


class PricingRule(models.Model):
    """
    Flexible pricing rule applied to an inflatable or globally.
    """
    class RuleType(models.TextChoices):
        WEEKEND = 'weekend', 'Weekend Uplift'
        HOLIDAY = 'holiday', 'Holiday Uplift'
        SEASONAL = 'seasonal', 'Seasonal Uplift'
        CUSTOM_DATE = 'custom_date', 'Custom Date Override'
        WEEKDAY = 'weekday', 'Weekday Discount'

    class ValueType(models.TextChoices):
        PERCENTAGE = 'percentage', 'Percentage (%)'
        FIXED = 'fixed', 'Fixed Amount ($)'
        OVERRIDE = 'override', 'Override Price ($)'

    inflatable = models.ForeignKey(
        'catalog.Inflatable', on_delete=models.CASCADE,
        related_name='pricing_rules', null=True, blank=True,
        help_text='Leave blank to apply globally to all inflatables'
    )
    name = models.CharField(max_length=100)
    rule_type = models.CharField(max_length=20, choices=RuleType.choices)
    value_type = models.CharField(max_length=20, choices=ValueType.choices, default=ValueType.PERCENTAGE)
    value = models.DecimalField(max_digits=10, decimal_places=2, help_text='% uplift, $ amount, or override price')

    # For custom_date and seasonal rules
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)

    priority = models.PositiveIntegerField(default=0, help_text='Higher priority wins on conflicts')
    is_active = models.BooleanField(default=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Pricing Rule'
        verbose_name_plural = 'Pricing Rules'
        ordering = ['-priority', 'name']

    def __str__(self):
        target = self.inflatable.title if self.inflatable else 'All Inflatables'
        return f'{self.name} → {target}'


class BlackoutDate(models.Model):
    """
    A date on which an inflatable (or all inflatables) is unavailable.
    Can represent a booked date block, maintenance, or holiday closure.
    """
    class BlockReason(models.TextChoices):
        ADMIN_BLOCK = 'admin', 'Admin Block'
        MAINTENANCE = 'maintenance', 'Maintenance'
        HOLIDAY_CLOSURE = 'holiday', 'Holiday Closure'
        WEATHER = 'weather', 'Weather / Safety'

    inflatable = models.ForeignKey(
        'catalog.Inflatable', on_delete=models.CASCADE,
        related_name='blackout_dates', null=True, blank=True,
        help_text='Leave blank to block ALL inflatables on this date'
    )
    date = models.DateField()
    reason = models.CharField(max_length=20, choices=BlockReason.choices, default=BlockReason.ADMIN_BLOCK)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Blackout Date'
        verbose_name_plural = 'Blackout Dates'
        ordering = ['date']
        unique_together = [['inflatable', 'date']]

    def __str__(self):
        target = self.inflatable.title if self.inflatable else 'All Inflatables'
        return f'{self.date} — {target} ({self.get_reason_display()})'


class MaintenanceBlock(models.Model):
    """
    A maintenance window that blocks a specific inflatable for a date range.
    """
    inflatable = models.ForeignKey(
        'catalog.Inflatable', on_delete=models.CASCADE,
        related_name='maintenance_blocks'
    )
    start_date = models.DateField()
    end_date = models.DateField()
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Maintenance Block'
        verbose_name_plural = 'Maintenance Blocks'
        ordering = ['start_date']

    def __str__(self):
        return f'{self.inflatable.title}: {self.start_date} – {self.end_date}'


class DeliveryZone(models.Model):
    """
    Defines a delivery area by ZIP codes and associated delivery fee.
    """
    name = models.CharField(max_length=100)
    zip_codes = models.JSONField(default=list, help_text='List of ZIP code strings')
    delivery_fee = models.DecimalField(max_digits=8, decimal_places=2)
    distance_description = models.CharField(max_length=200, blank=True, help_text='e.g. Within 20 miles of Houston')
    is_active = models.BooleanField(default=True)
    notes = models.TextField(blank=True)

    class Meta:
        verbose_name = 'Delivery Zone'
        verbose_name_plural = 'Delivery Zones'
        ordering = ['delivery_fee']

    def __str__(self):
        return f'{self.name} (${self.delivery_fee})'


class Addon(models.Model):
    """
    Optional add-ons that can be attached to a reservation (generator, tables, etc.)
    """
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True, blank=True)
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=8, decimal_places=2)
    is_active = models.BooleanField(default=True)
    sort_order = models.PositiveIntegerField(default=0)
    notes = models.TextField(blank=True)

    class Meta:
        verbose_name = 'Add-on'
        verbose_name_plural = 'Add-ons'
        ordering = ['sort_order', 'name']

    def __str__(self):
        return f'{self.name} (${self.price})'

    def save(self, *args, **kwargs):
        if not self.slug:
            from django.utils.text import slugify
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)
