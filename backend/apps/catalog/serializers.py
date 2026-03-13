"""
Serializers for catalog API endpoints.
"""
from rest_framework import serializers
from .models import Category, Tag, Inflatable, InflatableMedia


class CategorySerializer(serializers.ModelSerializer):
    inflatable_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description', 'icon', 'image', 'sort_order', 'inflatable_count']

    def get_inflatable_count(self, obj):
        return obj.inflatables.filter(status='active').count()


class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tag
        fields = ['id', 'name', 'slug']


class InflatableMediaSerializer(serializers.ModelSerializer):
    class Meta:
        model = InflatableMedia
        fields = ['id', 'media_type', 'image', 'video_url', 'alt_text', 'caption', 'sort_order', 'is_thumbnail']


class InflatableListSerializer(serializers.ModelSerializer):
    """Compact serializer for catalog list/cards."""
    category_name = serializers.CharField(source='category.name', read_only=True)
    category_slug = serializers.CharField(source='category.slug', read_only=True)
    thumbnail_url = serializers.SerializerMethodField()

    class Meta:
        model = Inflatable
        fields = [
            'id', 'title', 'slug', 'short_description', 'status',
            'category_name', 'category_slug', 'wet_dry',
            'age_recommendation', 'capacity',
            'base_price', 'weekend_price', 'holiday_price', 'weekday_price',
            'thumbnail_url', 'featured',
            'length_ft', 'width_ft', 'height_ft',
        ]

    def get_thumbnail_url(self, obj):
        request = self.context.get('request')
        if obj.thumbnail:
            url = obj.thumbnail.url
            return request.build_absolute_uri(url) if request else url
        # Fall back to first image in media
        first_media = obj.media.filter(media_type='image').first()
        if first_media and first_media.image:
            url = first_media.image.url
            return request.build_absolute_uri(url) if request else url
        return None


class InflatableDetailSerializer(serializers.ModelSerializer):
    """Full detail serializer for product pages."""
    category = CategorySerializer(read_only=True)
    tags = TagSerializer(many=True, read_only=True)
    media = InflatableMediaSerializer(many=True, read_only=True)
    dimensions_display = serializers.CharField(read_only=True)

    class Meta:
        model = Inflatable
        fields = [
            'id', 'title', 'slug', 'status', 'category', 'subcategory', 'tags',
            'short_description', 'description', 'supervision_notes',
            'setup_requirements', 'delivery_limitations',
            'length_ft', 'width_ft', 'height_ft', 'dimensions_display',
            'wet_dry', 'age_recommendation', 'capacity', 'power_requirements',
            'base_price', 'weekday_price', 'weekend_price', 'holiday_price',
            'deposit_percentage',
            'media', 'video_embed_url', 'featured',
            'meta_title', 'meta_description',
        ]
