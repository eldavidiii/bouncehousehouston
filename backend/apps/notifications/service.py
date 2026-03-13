"""
Notification service for Bounce House Houston.
Sends booking confirmation and admin alert emails.
Abstracted for easy swap to Celery/SendGrid/SES.
"""
from django.core.mail import send_mail
from django.conf import settings
from django.template.loader import render_to_string


def send_booking_confirmation(reservation):
    """Send confirmation email to the customer."""
    subject = f'Booking Confirmed — {reservation.reservation_number} | Bounce House Houston'
    context = {
        'reservation': reservation,
        'business_name': settings.BUSINESS_NAME,
        'business_phone': settings.BUSINESS_PHONE,
        'business_email': settings.BUSINESS_EMAIL,
    }
    html_message = render_to_string('emails/booking_confirmation.html', context)
    text_message = render_to_string('emails/booking_confirmation.txt', context)

    send_mail(
        subject=subject,
        message=text_message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[reservation.customer_email],
        html_message=html_message,
        fail_silently=False,
    )


def send_admin_booking_alert(reservation):
    """Notify the admin of a new booking."""
    subject = f'New Booking: {reservation.reservation_number} — {reservation.event_date}'
    context = {
        'reservation': reservation,
    }
    html_message = render_to_string('emails/admin_booking_alert.html', context)
    text_message = render_to_string('emails/admin_booking_alert.txt', context)

    send_mail(
        subject=subject,
        message=text_message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[settings.ADMIN_EMAIL],
        html_message=html_message,
        fail_silently=True,  # Don't fail the booking if admin email fails
    )


def send_payment_confirmation(reservation, payment):
    """Send a payment receipt email."""
    subject = f'Payment Received — {reservation.reservation_number} | Bounce House Houston'
    context = {
        'reservation': reservation,
        'payment': payment,
        'business_name': settings.BUSINESS_NAME,
    }
    html_message = render_to_string('emails/payment_confirmation.html', context)
    text_message = render_to_string('emails/payment_confirmation.txt', context)

    send_mail(
        subject=subject,
        message=text_message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[reservation.customer_email],
        html_message=html_message,
        fail_silently=False,
    )
