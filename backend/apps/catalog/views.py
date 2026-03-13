"""
Catalog API views.
"""
from rest_framework import generics, filters
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Category, Inflatable
from .serializers import CategorySerializer, InflatableListSerializer, InflatableDetailSerializer


class CategoryListView(generics.ListAPIView):
    """List all active categories."""
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]
    queryset = Category.objects.filter(is_active=True).order_by('sort_order')


class InflatableListView(generics.ListAPIView):
    """
    List all active inflatables.
    Supports filtering by category, wet/dry, search, and feature tags.
    """
    serializer_class = InflatableListSerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'short_description', 'tags__name']
    ordering_fields = ['base_price', 'title', '-featured']
    ordering = ['-featured', 'title']

    def get_queryset(self):
        qs = Inflatable.objects.filter(status='active').select_related('category').prefetch_related('media', 'tags')
        category = self.request.query_params.get('category')
        wet_dry = self.request.query_params.get('wet_dry')
        featured = self.request.query_params.get('featured')

        if category:
            qs = qs.filter(category__slug=category)
        if wet_dry:
            qs = qs.filter(wet_dry=wet_dry)
        if featured:
            qs = qs.filter(featured=True)
        return qs


class InflatableDetailView(generics.RetrieveAPIView):
    """Full detail for a single inflatable (by slug)."""
    serializer_class = InflatableDetailSerializer
    permission_classes = [AllowAny]
    lookup_field = 'slug'
    queryset = Inflatable.objects.filter(status='active').select_related('category').prefetch_related('media', 'tags')


class FeaturedInflatablesView(generics.ListAPIView):
    """Returns featured inflatables for homepage hero."""
    serializer_class = InflatableListSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Inflatable.objects.filter(status='active', featured=True)[:8]
