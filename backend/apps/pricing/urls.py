from django.urls import path
from . import views

urlpatterns = [
    path('availability/<int:inflatable_id>/', views.AvailabilityCalendarView.as_view(), name='availability-calendar'),
    path('calculate/', views.PriceCalculationView.as_view(), name='price-calculate'),
    path('delivery-zone-check/', views.DeliveryZoneCheckView.as_view(), name='delivery-zone-check'),
    path('addons/', views.AddonListView.as_view(), name='addon-list'),
]
