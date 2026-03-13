"""
Versioned API URL routing for /api/v1/
"""
from django.urls import path, include

urlpatterns = [
    path('catalog/', include('apps.catalog.urls')),
    path('pricing/', include('apps.pricing.urls')),
    path('reservations/', include('apps.reservations.urls')),
    path('payments/', include('apps.payments.urls')),
    path('users/', include('apps.users.urls')),
]
