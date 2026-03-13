from django.urls import path
from . import views

urlpatterns = [
    path('categories/', views.CategoryListView.as_view(), name='category-list'),
    path('inflatables/', views.InflatableListView.as_view(), name='inflatable-list'),
    path('inflatables/featured/', views.FeaturedInflatablesView.as_view(), name='inflatable-featured'),
    path('inflatables/<slug:slug>/', views.InflatableDetailView.as_view(), name='inflatable-detail'),
]
