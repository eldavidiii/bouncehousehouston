"""
Availability logic for Bounce House Houston.

Determines whether an inflatable is available on a given date,
considering blackout dates, maintenance blocks, and confirmed reservations.
Uses DB transactions to safely lock inventory.
"""
from datetime import date, timedelta
from typing import Dict
from enum import Enum

from django.db import transaction
from django.utils import timezone


class AvailabilityStatus(str, Enum):
    AVAILABLE = 'available'
    UNAVAILABLE = 'unavailable'
    BOOKED = 'booked'
    MAINTENANCE = 'maintenance'
    BLACKOUT = 'blackout'


def get_booked_dates(inflatable) -> set:
    """
    Returns a set of dates where this inflatable is confirmed as booked
    (reserved, partially_paid, or paid reservation).
    """
    from apps.reservations.models import Reservation, ReservationItem
    active_statuses = [
        Reservation.Status.RESERVED,
        Reservation.Status.PARTIALLY_PAID,
        Reservation.Status.PAID,
    ]
    booked_item_ids = ReservationItem.objects.filter(
        inflatable=inflatable,
        reservation__status__in=active_statuses,
    ).values_list('reservation__event_date', flat=True)

    return set(booked_item_ids)


def get_blackout_dates(inflatable) -> set:
    """Returns all blackout dates (global or inflatable-specific)."""
    from apps.pricing.models import BlackoutDate
    from django.db.models import Q
    dates = BlackoutDate.objects.filter(
        Q(inflatable=inflatable) | Q(inflatable__isnull=True)
    ).values_list('date', flat=True)
    return set(dates)


def get_maintenance_dates(inflatable) -> set:
    """Returns all dates covered by maintenance blocks for this inflatable."""
    from apps.pricing.models import MaintenanceBlock
    blocks = MaintenanceBlock.objects.filter(inflatable=inflatable)
    all_dates = set()
    for block in blocks:
        d = block.start_date
        while d <= block.end_date:
            all_dates.add(d)
            d += timedelta(days=1)
    return all_dates


def check_available(inflatable, event_date: date) -> bool:
    """
    Fast boolean check: is this inflatable available on the given date?
    """
    if event_date in get_blackout_dates(inflatable):
        return False
    if event_date in get_maintenance_dates(inflatable):
        return False
    if event_date in get_booked_dates(inflatable):
        return False
    return True


def get_monthly_availability(inflatable, year: int, month: int) -> Dict[str, str]:
    """
    Returns a dict mapping YYYY-MM-DD strings to AvailabilityStatus values
    for all days in the given month.

    Used by the frontend calendar to color-code dates.
    """
    import calendar
    _, days_in_month = calendar.monthrange(year, month)

    booked = get_booked_dates(inflatable)
    blackout = get_blackout_dates(inflatable)
    maintenance = get_maintenance_dates(inflatable)
    today = date.today()

    result = {}
    for day in range(1, days_in_month + 1):
        d = date(year, month, day)
        key = d.isoformat()

        if d < today:
            result[key] = AvailabilityStatus.UNAVAILABLE
        elif d in blackout:
            result[key] = AvailabilityStatus.BLACKOUT
        elif d in maintenance:
            result[key] = AvailabilityStatus.MAINTENANCE
        elif d in booked:
            result[key] = AvailabilityStatus.BOOKED
        else:
            result[key] = AvailabilityStatus.AVAILABLE

    return result


@transaction.atomic
def reserve_inventory(inflatable, event_date: date, reservation) -> bool:
    """
    Transactionally lock inventory for this inflatable on the given date.
    Uses SELECT FOR UPDATE to prevent race conditions.

    Returns True if successfully reserved, False if already taken.
    """
    from apps.reservations.models import Reservation, ReservationItem

    # Re-check availability inside the transaction with a lock
    active_statuses = [
        Reservation.Status.RESERVED,
        Reservation.Status.PARTIALLY_PAID,
        Reservation.Status.PAID,
    ]

    conflict = ReservationItem.objects.select_for_update().filter(
        inflatable=inflatable,
        reservation__event_date=event_date,
        reservation__status__in=active_statuses,
    ).exclude(reservation=reservation).exists()

    if conflict:
        return False

    # Also check blackouts and maintenance
    if not check_available(inflatable, event_date):
        return False

    return True
