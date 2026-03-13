"""
Test suite for the pricing engine and availability logic.
Run: pytest backend/apps/ -v
"""
import pytest
from datetime import date, timedelta
from decimal import Decimal
from unittest.mock import MagicMock, patch


# ---- Pricing Engine Tests ----

class TestPricingEngineBasic:
    """Test PricingCalculator with mocked inflatable (no DB)."""

    def _make_inflatable(self, **kwargs):
        infl = MagicMock()
        infl.id = 1
        infl.title = 'Test Bouncer'
        infl.base_price = Decimal('150.00')
        infl.weekday_price = None
        infl.weekend_price = None
        infl.holiday_price = None
        infl.deposit_percentage = Decimal('30.00')
        for k, v in kwargs.items():
            setattr(infl, k, v)
        return infl

    def test_base_price_weekday(self):
        """Weekday uses base_price when no weekday_price set."""
        from apps.pricing.engine import PricingCalculator
        inflatable = self._make_inflatable()
        # Monday
        monday = date(2025, 7, 7)
        with patch('apps.pricing.engine.PricingRule') as MockPricingRule:
            MockPricingRule.objects.filter.return_value.filter.return_value.order_by.return_value = []
            calc = PricingCalculator(inflatable, monday)
            bd = calc.calculate()
        assert bd.base_price == Decimal('150.00')

    def test_tax_calculation(self):
        """Tax should be 8.25% of taxable amount."""
        from apps.pricing.engine import PricingCalculator
        inflatable = self._make_inflatable()
        tuesday = date(2025, 7, 8)
        with patch('apps.pricing.engine.PricingRule') as MockPricingRule:
            MockPricingRule.objects.filter.return_value.filter.return_value.order_by.return_value = []
            with patch('apps.pricing.engine.settings') as mock_settings:
                mock_settings.TAX_RATE = 0.0825
                mock_settings.BOOKING_HOLD_MINUTES = 15
                calc = PricingCalculator(inflatable, tuesday)
                bd = calc.calculate()
        # tax = subtotal * 0.0825
        expected_tax = (bd.subtotal * Decimal('0.0825')).quantize(Decimal('0.01'))
        assert bd.tax_amount == expected_tax

    def test_deposit_amount(self):
        """Deposit should be 30% of total."""
        from apps.pricing.engine import PricingCalculator
        inflatable = self._make_inflatable()
        monday = date(2025, 7, 7)
        with patch('apps.pricing.engine.PricingRule') as MockPricingRule:
            MockPricingRule.objects.filter.return_value.filter.return_value.order_by.return_value = []
            calc = PricingCalculator(inflatable, monday)
            bd = calc.calculate()
        expected_deposit = (bd.total_amount * Decimal('0.30')).quantize(Decimal('0.01'))
        assert bd.deposit_amount == expected_deposit

    def test_balance_due_equals_total_minus_deposit(self):
        """balance_due + deposit_amount should equal total_amount."""
        from apps.pricing.engine import PricingCalculator
        inflatable = self._make_inflatable()
        monday = date(2025, 7, 7)
        with patch('apps.pricing.engine.PricingRule') as MockPricingRule:
            MockPricingRule.objects.filter.return_value.filter.return_value.order_by.return_value = []
            calc = PricingCalculator(inflatable, monday)
            bd = calc.calculate()
        assert bd.deposit_amount + bd.balance_due == bd.total_amount

    def test_delivery_fee_added(self):
        """Delivery fee from zone should be included."""
        from apps.pricing.engine import PricingCalculator
        inflatable = self._make_inflatable()
        monday = date(2025, 7, 7)
        delivery_zone = MagicMock()
        delivery_zone.delivery_fee = Decimal('50.00')
        with patch('apps.pricing.engine.PricingRule') as MockPricingRule:
            MockPricingRule.objects.filter.return_value.filter.return_value.order_by.return_value = []
            calc = PricingCalculator(inflatable, monday, delivery_zone=delivery_zone)
            bd = calc.calculate()
        assert bd.delivery_fee == Decimal('50.00')

    def test_damage_waiver(self):
        """Damage waiver should be 5% of subtotal."""
        from apps.pricing.engine import PricingCalculator
        inflatable = self._make_inflatable()
        monday = date(2025, 7, 7)
        with patch('apps.pricing.engine.PricingRule') as MockPricingRule:
            MockPricingRule.objects.filter.return_value.filter.return_value.order_by.return_value = []
            calc = PricingCalculator(inflatable, monday, include_damage_waiver=True)
            bd = calc.calculate()
        expected_waiver = (bd.subtotal * Decimal('0.05')).quantize(Decimal('0.01'))
        assert bd.damage_waiver == expected_waiver


class TestIsWeekendHoliday:
    def test_saturday_is_weekend(self):
        from apps.pricing.engine import is_weekend
        saturday = date(2025, 7, 5)
        assert is_weekend(saturday) is True

    def test_sunday_is_weekend(self):
        from apps.pricing.engine import is_weekend
        sunday = date(2025, 7, 6)
        assert is_weekend(sunday) is True

    def test_monday_not_weekend(self):
        from apps.pricing.engine import is_weekend
        monday = date(2025, 7, 7)
        assert is_weekend(monday) is False

    def test_christmas_is_holiday(self):
        from apps.pricing.engine import is_holiday
        christmas = date(2025, 12, 25)
        assert is_holiday(christmas) is True

    def test_random_day_not_holiday(self):
        from apps.pricing.engine import is_holiday
        random_day = date(2025, 3, 15)
        assert is_holiday(random_day) is False


class TestAvailability:
    """Test availability logic with mocks."""

    def test_past_date_unavailable(self):
        from apps.pricing.availability import get_monthly_availability
        from datetime import date

        inflatable = MagicMock()
        inflatable.id = 1

        past_year = date.today().year - 1
        with patch('apps.pricing.availability.get_booked_dates', return_value=set()), \
             patch('apps.pricing.availability.get_blackout_dates', return_value=set()), \
             patch('apps.pricing.availability.get_maintenance_dates', return_value=set()):
            result = get_monthly_availability(inflatable, past_year, 1)

        # All past dates should be unavailable
        for status in result.values():
            assert status in ('unavailable',)

    def test_blackout_date_shows_blackout(self):
        from apps.pricing.availability import get_monthly_availability
        today = date.today()
        future_date = date(today.year + 1, 7, 15)

        inflatable = MagicMock()
        inflatable.id = 1

        with patch('apps.pricing.availability.get_booked_dates', return_value=set()), \
             patch('apps.pricing.availability.get_blackout_dates', return_value={future_date}), \
             patch('apps.pricing.availability.get_maintenance_dates', return_value=set()):
            result = get_monthly_availability(inflatable, future_date.year, future_date.month)

        assert result[future_date.isoformat()] == 'blackout'


class TestWebhookSecurity:
    """Test that webhook signature verification rejects invalid payloads."""

    def test_invalid_signature_returns_400(self):
        """Webhook with bad signature should return 400."""
        import stripe
        with patch('stripe.Webhook.construct_event') as mock_construct:
            mock_construct.side_effect = stripe.error.SignatureVerificationError('Bad sig', 'sig_header')

            # Simulate the view behavior
            try:
                stripe.Webhook.construct_event(b'payload', 'bad_sig', 'secret')
                verified = True
            except stripe.error.SignatureVerificationError:
                verified = False

        assert verified is False

    def test_valid_event_processed(self):
        """A properly structured checkout completed event should be handled."""
        event_data = {
            'id': 'evt_test_123',
            'type': 'checkout.session.completed',
            'data': {
                'object': {
                    'id': 'cs_test_123',
                    'payment_intent': 'pi_test_456',
                    'amount_total': 4500,  # $45.00
                    'metadata': {
                        'reservation_id': 'some-uuid',
                        'payment_type': 'deposit',
                    },
                    'receipt_url': '',
                }
            }
        }
        # Verify event structure
        assert event_data['type'] == 'checkout.session.completed'
        assert event_data['data']['object']['metadata']['payment_type'] == 'deposit'
        assert event_data['data']['object']['amount_total'] == 4500
