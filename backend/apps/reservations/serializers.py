"""
Reservation serializers.
"""
from rest_framework import serializers
from .models import Reservation, ReservationItem, ReservationAddon, Address


class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = ['id', 'street', 'city', 'state', 'zip_code', 'notes']


class ReservationItemSerializer(serializers.ModelSerializer):
    inflatable_title = serializers.CharField(source='inflatable.title', read_only=True)
    inflatable_slug = serializers.CharField(source='inflatable.slug', read_only=True)

    class Meta:
        model = ReservationItem
        fields = ['id', 'inflatable', 'inflatable_title', 'inflatable_slug', 'quantity', 'unit_price', 'line_total', 'price_rule_applied']


class ReservationAddonSerializer(serializers.ModelSerializer):
    addon_name = serializers.CharField(source='addon.name', read_only=True)

    class Meta:
        model = ReservationAddon
        fields = ['id', 'addon', 'addon_name', 'quantity', 'unit_price', 'line_total']


class ReservationCreateSerializer(serializers.Serializer):
    """
    Validates input for creating/updating a reservation before payment.
    """
    inflatable_id = serializers.IntegerField()
    event_date = serializers.DateField()
    event_start_time = serializers.TimeField()
    event_end_time = serializers.TimeField()
    event_type = serializers.ChoiceField(choices=Reservation.EventType.choices, default='backyard')
    event_notes = serializers.CharField(required=False, allow_blank=True, default='')

    customer_first_name = serializers.CharField(max_length=100)
    customer_last_name = serializers.CharField(max_length=100)
    customer_email = serializers.EmailField()
    customer_phone = serializers.CharField(max_length=20)

    delivery_street = serializers.CharField(max_length=255)
    delivery_city = serializers.CharField(max_length=100)
    delivery_state = serializers.CharField(max_length=50, default='TX')
    delivery_zip_code = serializers.CharField(max_length=10)
    delivery_notes = serializers.CharField(required=False, allow_blank=True, default='')

    delivery_zone_id = serializers.IntegerField(required=False, allow_null=True)
    addon_ids = serializers.ListField(child=serializers.IntegerField(), required=False, default=list)
    include_damage_waiver = serializers.BooleanField(default=False)


class ReservationDetailSerializer(serializers.ModelSerializer):
    items = ReservationItemSerializer(many=True, read_only=True)
    addons = ReservationAddonSerializer(many=True, read_only=True)
    delivery_address = AddressSerializer(read_only=True)

    class Meta:
        model = Reservation
        fields = [
            'id', 'reservation_number', 'status',
            'customer_first_name', 'customer_last_name', 'customer_email', 'customer_phone',
            'event_date', 'event_start_time', 'event_end_time', 'event_type', 'event_notes',
            'delivery_address',
            'subtotal', 'delivery_fee', 'addon_total', 'damage_waiver',
            'tax_amount', 'total_amount', 'deposit_amount', 'amount_paid', 'balance_due',
            'items', 'addons',
            'created_at', 'hold_until',
        ]
