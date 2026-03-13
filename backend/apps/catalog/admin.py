"""
Django Admin for the catalog app.
"""
from django.contrib import admin
from django.utils.html import format_html
from .models import Category, Tag, Inflatable, InflatableMedia


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug', 'sort_order', 'is_active', 'inflatable_count']
    list_editable = ['sort_order', 'is_active']
    prepopulated_fields = {'slug': ('name',)}
    search_fields = ['name']

    def inflatable_count(self, obj):
        return obj.inflatables.count()
    inflatable_count.short_description = 'Inflatables'


@admin.register(Tag)
class TagAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug']
    prepopulated_fields = {'slug': ('name',)}


class InflatableMediaInline(admin.TabularInline):
    model = InflatableMedia
    extra = 1
    fields = ['media_type', 'image', 'video_url', 'alt_text', 'sort_order', 'is_thumbnail', 'preview']
    readonly_fields = ['preview']

    def preview(self, obj):
        if obj.image:
            return format_html('<img src="{}" style="height:60px;border-radius:4px;" />', obj.image.url)
        return '—'
    preview.short_description = 'Preview'


@admin.register(Inflatable)
class InflatableAdmin(admin.ModelAdmin):
    list_display = [
        'title', 'category', 'status', 'wet_dry', 'base_price',
        'weekend_price', 'featured', 'quantity', 'thumbnail_preview'
    ]
    list_filter = ['status', 'category', 'wet_dry', 'featured']
    list_editable = ['status', 'featured', 'quantity']
    search_fields = ['title', 'description', 'tags__name']
    prepopulated_fields = {'slug': ('title',)}
    filter_horizontal = ['tags']
    readonly_fields = ['thumbnail_preview', 'created_at', 'updated_at']
    inlines = [InflatableMediaInline]

    fieldsets = [
        ('Identity', {
            'fields': ['title', 'slug', 'status', 'category', 'subcategory', 'tags', 'featured']
        }),
        ('Descriptions', {
            'fields': ['short_description', 'description', 'supervision_notes', 'setup_requirements', 'delivery_limitations', 'cleaning_notes']
        }),
        ('Specifications', {
            'fields': ['length_ft', 'width_ft', 'height_ft', 'wet_dry', 'age_recommendation', 'capacity', 'power_requirements']
        }),
        ('Pricing', {
            'fields': ['base_price', 'weekday_price', 'weekend_price', 'holiday_price', 'deposit_percentage', 'quantity']
        }),
        ('Media', {
            'fields': ['thumbnail', 'thumbnail_preview', 'video_embed_url']
        }),
        ('SEO', {
            'fields': ['meta_title', 'meta_description', 'og_image'],
            'classes': ['collapse']
        }),
        ('Timestamps', {
            'fields': ['created_at', 'updated_at'],
            'classes': ['collapse']
        }),
    ]

    def thumbnail_preview(self, obj):
        if obj.thumbnail:
            return format_html('<img src="{}" style="height:60px;border-radius:4px;" />', obj.thumbnail.url)
        return '—'
    thumbnail_preview.short_description = 'Thumbnail'
