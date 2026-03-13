from django.urls import path
from . import views

urlpatterns = [
    path('', views.ReservationCreateView.as_view(), name='reservation-create'),
    path('<uuid:reservation_id>/', views.ReservationDetailView.as_view(), name='reservation-detail'),
]
