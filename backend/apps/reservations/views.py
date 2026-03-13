"""
Reservation API views.
Creates draft reservations and retrieves reservation details.
"""
from datetime import date, timedelta
from decimal import Decimal

from django.utils import timezone
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404

from apps.catalog.models import Inflatable
from apps.pricing.models import DeliveryZone, Addon
from apps.pricing.engine import PricingCalculator
from apps.pricing.availability import check_available, reserve_inventory
from .models import Reservation, ReservationItem, ReservationAddon, Address
from .serializers import ReservationCreateSerializer, ReservationDetailSerializer


class ReservationCreateView(APIView):
    """
    Create a draft reservation. Inventory is held for BOOKING_HOLD_MINUTES.
    The reservation moves to pending_payment status and must be paid to be confirmed.
    """

    def post(self, request):
        serializer = ReservationCreateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data

        inflatable = get_object_or_404(Inflatable, id=data['inflatable_id'], status='active')
        event_date = data['event_date']

        if event_date < date.today():
            return Response({'error': 'Event date must be in the future'}, status=status.HTTP_400_BAD_REQUEST)

        if not check_available(inflatable, event_date):
            return Response({'error': 'This inflatable is not available on the selected date'}, status=status.HTTP_409_CONFLICT)

        delivery_zone = None
        if data.get('delivery_zone_id'):
            delivery_zone = get_object_or_404(DeliveryZone, id=data['delivery_zone_id'], is_active=True)

        addons = []
        for addon_id in data.get('addon_ids', []):
            try:
                addons.append(Addon.objects.get(id=addon_id, is_active=True))
            except Addon.DoesNotExist:
                pass

        # Calculate pricing
        calc = PricingCalculator(
            inflatable=inflatable,
            event_date=event_date,
            delivery_zone=delivery_zone,
            selected_addons=addons,
            include_damage_waiver=data.get('include_damage_waiver', False),
        )
        breakdown = calc.calculate()

        # Create address
        address = Address.objects.create(
            street=data['delivery_street'],
            city=data['delivery_city'],
            state=data.get('delivery_state', 'TX'),
            zip_code=data['delivery_zip_code'],
            notes=data.get('delivery_notes', ''),
        )

        # Create reservation
        hold_minutes = getattr(settings, 'BOOKING_HOLD_MINUTES', 15)
        reservation = Reservation.objects.create(
            customer=request.user if request.user.is_authenticated else None,
            customer_first_name=data['customer_first_name'],
            customer_last_name=data['customer_last_name'],
            customer_email=data['customer_email'],
            customer_phone=data['customer_phone'],
            event_date=event_date,
            event_start_time=data['event_start_time'],
            event_end_time=data['event_end_time'],
            event_type=data.get('event_type', 'backyard'),
            event_notes=data.get('event_notes', ''),
            delivery_address=address,
            delivery_zone=delivery_zone,
            subtotal=breakdown.subtotal,
            delivery_fee=breakdown.delivery_fee,
            addon_total=breakdown.addon_total,
            damage_waiver=breakdown.damage_waiver,
            tax_amount=breakdown.tax_amount,
            total_amount=breakdown.total_amount,
            deposit_amount=breakdown.deposit_amount,
            balance_due=breakdown.balance_due,
            status=Reservation.Status.PENDING_PAYMENT,
            hold_until=timezone.now() + timedelta(minutes=hold_minutes),
        )

        # Create reservation item
        ReservationItem.objects.create(
            reservation=reservation,
            inflatable=inflatable,
            quantity=1,
            unit_price=breakdown.subtotal,
            line_total=breakdown.subtotal,
            price_rule_applied=breakdown.date_rule_label,
        )

        # Create addon records
        for addon in addons:
            price = Decimal(str(addon.price))
            ReservationAddon.objects.create(
                reservation=reservation,
                addon=addon,
                quantity=1,
                unit_price=price,
                line_total=price,
            )

        out = ReservationDetailSerializer(reservation)
        return Response(out.data, status=status.HTTP_201_CREATED)


class ReservationDetailView(APIView):
    """Retrieve a reservation by ID (UUID)."""

    def get(self, request, reservation_id):
        # Customers can retrieve their own reservation by UUID (no auth needed for guest bookings)
        reservation = get_object_or_404(Reservation, id=reservation_id)
        out = ReservationDetailSerializer(reservation)
        return Response(out.data)
