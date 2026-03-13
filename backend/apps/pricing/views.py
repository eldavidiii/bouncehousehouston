"""
Pricing API views: availability calendar and price calculation.
"""
from datetime import date
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework import status
from django.shortcuts import get_object_or_404

from apps.catalog.models import Inflatable
from apps.pricing.models import DeliveryZone, Addon
from apps.pricing.availability import get_monthly_availability, check_available
from apps.pricing.engine import PricingCalculator


class AvailabilityCalendarView(APIView):
    """
    Returns availability status for every day in a given month.
    GET /api/v1/pricing/availability/{inflatable_id}/?year=2025&month=7
    """
    permission_classes = [AllowAny]

    def get(self, request, inflatable_id):
        inflatable = get_object_or_404(Inflatable, id=inflatable_id, status='active')
        try:
            year = int(request.query_params.get('year', date.today().year))
            month = int(request.query_params.get('month', date.today().month))
        except ValueError:
            return Response({'error': 'Invalid year or month'}, status=status.HTTP_400_BAD_REQUEST)

        availability = get_monthly_availability(inflatable, year, month)
        return Response({
            'inflatable_id': inflatable_id,
            'year': year,
            'month': month,
            'availability': availability,
        })


class PriceCalculationView(APIView):
    """
    Calculate a full price breakdown for a given inflatable, date, and options.
    POST /api/v1/pricing/calculate/

    Request body:
    {
        "inflatable_id": 1,
        "event_date": "2025-07-04",
        "delivery_zone_id": 2,        // optional
        "addon_ids": [1, 3],          // optional
        "include_damage_waiver": true // optional
    }
    """
    permission_classes = [AllowAny]

    def post(self, request):
        inflatable_id = request.data.get('inflatable_id')
        event_date_str = request.data.get('event_date')
        delivery_zone_id = request.data.get('delivery_zone_id')
        addon_ids = request.data.get('addon_ids', [])
        include_damage_waiver = request.data.get('include_damage_waiver', False)

        if not inflatable_id or not event_date_str:
            return Response({'error': 'inflatable_id and event_date are required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            event_date = date.fromisoformat(event_date_str)
        except ValueError:
            return Response({'error': 'Invalid event_date format. Use YYYY-MM-DD'}, status=status.HTTP_400_BAD_REQUEST)

        if event_date < date.today():
            return Response({'error': 'Event date must be in the future'}, status=status.HTTP_400_BAD_REQUEST)

        inflatable = get_object_or_404(Inflatable, id=inflatable_id, status='active')

        if not check_available(inflatable, event_date):
            return Response({'error': 'This inflatable is not available on the selected date'}, status=status.HTTP_409_CONFLICT)

        delivery_zone = None
        if delivery_zone_id:
            delivery_zone = get_object_or_404(DeliveryZone, id=delivery_zone_id, is_active=True)

        addons = []
        for addon_id in addon_ids:
            try:
                addon = Addon.objects.get(id=addon_id, is_active=True)
                addons.append(addon)
            except Addon.DoesNotExist:
                pass

        calc = PricingCalculator(
            inflatable=inflatable,
            event_date=event_date,
            delivery_zone=delivery_zone,
            selected_addons=addons,
            include_damage_waiver=include_damage_waiver,
        )
        breakdown = calc.calculate()

        return Response({
            'inflatable_id': inflatable.id,
            'inflatable_title': inflatable.title,
            'event_date': breakdown.event_date.isoformat(),
            'base_price': str(breakdown.base_price),
            'date_adjustment': str(breakdown.date_adjustment),
            'date_rule_label': breakdown.date_rule_label,
            'subtotal': str(breakdown.subtotal),
            'delivery_fee': str(breakdown.delivery_fee),
            'addon_lines': breakdown.addon_lines,
            'addon_total': str(breakdown.addon_total),
            'damage_waiver': str(breakdown.damage_waiver),
            'tax_rate': str(breakdown.tax_rate),
            'tax_amount': str(breakdown.tax_amount),
            'total_amount': str(breakdown.total_amount),
            'deposit_percentage': str(breakdown.deposit_percentage),
            'deposit_amount': str(breakdown.deposit_amount),
            'balance_due': str(breakdown.balance_due),
        })


class DeliveryZoneCheckView(APIView):
    """
    Given a ZIP code, return the matching delivery zone and fee.
    POST /api/v1/pricing/delivery-zone-check/
    """
    permission_classes = [AllowAny]

    def post(self, request):
        zip_code = request.data.get('zip_code', '').strip()
        if not zip_code:
            return Response({'error': 'zip_code is required'}, status=status.HTTP_400_BAD_REQUEST)

        for zone in DeliveryZone.objects.filter(is_active=True).order_by('delivery_fee'):
            if zip_code in zone.zip_codes:
                return Response({
                    'zone_id': zone.id,
                    'zone_name': zone.name,
                    'delivery_fee': str(zone.delivery_fee),
                    'description': zone.distance_description,
                    'serviceable': True,
                })

        return Response({
            'serviceable': False,
            'message': 'Sorry, we do not currently deliver to that ZIP code. Please contact us to check availability.',
        })


class AddonListView(APIView):
    """List all available add-ons."""
    permission_classes = [AllowAny]

    def get(self, request):
        addons = Addon.objects.filter(is_active=True).order_by('sort_order')
        data = [
            {
                'id': a.id,
                'name': a.name,
                'description': a.description,
                'price': str(a.price),
            }
            for a in addons
        ]
        return Response(data)
