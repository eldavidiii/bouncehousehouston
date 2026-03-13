"""
Pricing Engine for Bounce House Houston.

Calculates a full price breakdown given an inflatable, date, delivery zone,
and selected add-ons. Pure function — no side effects, fully testable.
"""
from dataclasses import dataclass, field
from datetime import date, datetime
from decimal import Decimal
from typing import List, Optional

from django.conf import settings


# US Federal Holidays (simplified; expand as needed)
FEDERAL_HOLIDAYS = {
    # month, day tuples (non-observed; actual observed dates may shift)
    (1, 1),   # New Year's Day
    (7, 4),   # Independence Day
    (11, 25), # Thanksgiving (approximate — handled by rule_type=holiday)
    (12, 25), # Christmas
    (12, 31), # New Year's Eve
    (5, 26),  # Memorial Day weekend (approximate)
    (9, 1),   # Labor Day (approximate)
}


def is_weekend(d: date) -> bool:
    """Saturday (5) or Sunday (6)."""
    return d.weekday() >= 5


def is_holiday(d: date) -> bool:
    """Check against known holiday dates."""
    return (d.month, d.day) in FEDERAL_HOLIDAYS


@dataclass
class PriceBreakdown:
    """Line-item price breakdown for a reservation."""
    inflatable_id: int
    inflatable_title: str
    event_date: date

    base_price: Decimal = Decimal('0.00')
    date_adjustment: Decimal = Decimal('0.00')  # weekend/holiday/seasonal adjustment
    date_rule_label: str = ''                     # human-readable rule name

    subtotal: Decimal = Decimal('0.00')           # base + date_adjustment
    delivery_fee: Decimal = Decimal('0.00')
    addon_total: Decimal = Decimal('0.00')
    damage_waiver: Decimal = Decimal('0.00')
    tax_amount: Decimal = Decimal('0.00')
    total_amount: Decimal = Decimal('0.00')

    deposit_percentage: Decimal = Decimal('30.00')
    deposit_amount: Decimal = Decimal('0.00')
    balance_due: Decimal = Decimal('0.00')

    addon_lines: List[dict] = field(default_factory=list)
    tax_rate: Decimal = Decimal('0.0825')


class PricingCalculator:
    """
    Calculates the full price for a reservation.

    Usage:
        calc = PricingCalculator(inflatable, event_date, delivery_zone, addons)
        breakdown = calc.calculate()
    """
    DAMAGE_WAIVER_RATE = Decimal('0.05')  # 5% of subtotal

    def __init__(
        self,
        inflatable,
        event_date: date,
        delivery_zone=None,
        selected_addons: Optional[List] = None,
        include_damage_waiver: bool = False,
    ):
        self.inflatable = inflatable
        self.event_date = event_date
        self.delivery_zone = delivery_zone
        self.selected_addons = selected_addons or []
        self.include_damage_waiver = include_damage_waiver
        self.tax_rate = Decimal(str(getattr(settings, 'TAX_RATE', 0.0825)))

    def calculate(self) -> PriceBreakdown:
        bd = PriceBreakdown(
            inflatable_id=self.inflatable.id,
            inflatable_title=self.inflatable.title,
            event_date=self.event_date,
            base_price=Decimal(str(self.inflatable.base_price)),
            tax_rate=self.tax_rate,
            deposit_percentage=Decimal(str(self.inflatable.deposit_percentage)),
        )

        bd.base_price = self._get_base_price()
        bd.date_adjustment, bd.date_rule_label = self._apply_date_rules(bd.base_price)
        bd.subtotal = (bd.base_price + bd.date_adjustment).quantize(Decimal('0.01'))

        bd.delivery_fee = self._get_delivery_fee()
        bd.addon_lines, bd.addon_total = self._get_addon_totals()

        if self.include_damage_waiver:
            bd.damage_waiver = (bd.subtotal * self.DAMAGE_WAIVER_RATE).quantize(Decimal('0.01'))

        taxable = bd.subtotal + bd.delivery_fee + bd.addon_total + bd.damage_waiver
        bd.tax_amount = (taxable * self.tax_rate).quantize(Decimal('0.01'))
        bd.total_amount = (taxable + bd.tax_amount).quantize(Decimal('0.01'))

        bd.deposit_amount = (
            bd.total_amount * (bd.deposit_percentage / Decimal('100'))
        ).quantize(Decimal('0.01'))
        bd.balance_due = (bd.total_amount - bd.deposit_amount).quantize(Decimal('0.01'))

        return bd

    def _get_base_price(self) -> Decimal:
        """
        Get the correct base price for the day type.
        Uses specific weekday/weekend/holiday prices if set on the inflatable.
        """
        d = self.event_date
        infl = self.inflatable

        if is_holiday(d) and infl.holiday_price:
            return Decimal(str(infl.holiday_price))
        if is_weekend(d) and infl.weekend_price:
            return Decimal(str(infl.weekend_price))
        if not is_weekend(d) and infl.weekday_price:
            return Decimal(str(infl.weekday_price))
        return Decimal(str(infl.base_price))

    def _apply_date_rules(self, base: Decimal):
        """
        Apply PricingRule adjustments for the event date.
        Returns (adjustment_amount, rule_label).
        Highest-priority matching rule wins.
        """
        from apps.pricing.models import PricingRule

        d = self.event_date

        rules = PricingRule.objects.filter(
            is_active=True,
        ).filter(
            # Global rules OR rules for this specific inflatable
            models_q(inflatable=None) | models_q(inflatable=self.inflatable)
        ).order_by('-priority')

        for rule in rules:
            if not self._rule_matches_date(rule, d):
                continue

            if rule.value_type == PricingRule.ValueType.PERCENTAGE:
                adjustment = (base * rule.value / Decimal('100')).quantize(Decimal('0.01'))
                return adjustment, rule.name
            elif rule.value_type == PricingRule.ValueType.FIXED:
                return rule.value.quantize(Decimal('0.01')), rule.name
            elif rule.value_type == PricingRule.ValueType.OVERRIDE:
                # Override: adjustment = override_price - base
                return (rule.value - base).quantize(Decimal('0.01')), rule.name

        return Decimal('0.00'), ''

    def _rule_matches_date(self, rule, d: date) -> bool:
        """Check if a PricingRule applies to a given date."""
        from apps.pricing.models import PricingRule

        if rule.rule_type == PricingRule.RuleType.WEEKEND:
            return is_weekend(d)
        elif rule.rule_type == PricingRule.RuleType.HOLIDAY:
            return is_holiday(d)
        elif rule.rule_type == PricingRule.RuleType.WEEKDAY:
            return not is_weekend(d)
        elif rule.rule_type in (PricingRule.RuleType.SEASONAL, PricingRule.RuleType.CUSTOM_DATE):
            if rule.start_date and rule.end_date:
                return rule.start_date <= d <= rule.end_date
        return False

    def _get_delivery_fee(self) -> Decimal:
        if self.delivery_zone:
            return Decimal(str(self.delivery_zone.delivery_fee))
        return Decimal('0.00')

    def _get_addon_totals(self):
        lines = []
        total = Decimal('0.00')
        for item in self.selected_addons:
            # item can be (addon_object, quantity) tuple or addon object
            if isinstance(item, tuple):
                addon, qty = item
            else:
                addon, qty = item, 1
            line_total = (Decimal(str(addon.price)) * qty).quantize(Decimal('0.01'))
            lines.append({
                'addon_id': addon.id,
                'name': addon.name,
                'quantity': qty,
                'unit_price': str(addon.price),
                'line_total': str(line_total),
            })
            total += line_total
        return lines, total


def models_q(**kwargs):
    """Helper to create Q objects (avoids circular import at module load time)."""
    from django.db.models import Q
    return Q(**kwargs)
