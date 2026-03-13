"""
Catalog models for Bounce House Houston.
Covers inflatables, categories, tags, media, and all listing metadata.
"""
from django.db import models
from django.utils.text import slugify


class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(unique=True, blank=True)
    description = models.TextField(blank=True)
    icon = models.CharField(max_length=100, blank=True, help_text='Icon class or emoji')
    image = models.ImageField(upload_to='categories/', null=True, blank=True)
    sort_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    # SEO
    meta_title = models.CharField(max_length=200, blank=True)
    meta_description = models.TextField(blank=True)

    class Meta:
        verbose_name = 'Category'
        verbose_name_plural = 'Categories'
        ordering = ['sort_order', 'name']

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)


class Tag(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(unique=True, blank=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)


class Inflatable(models.Model):
    """
    Core catalog item — an inflatable rental unit.
    """
    class Status(models.TextChoices):
        ACTIVE = 'active', 'Active'
        INACTIVE = 'inactive', 'Inactive'
        COMING_SOON = 'coming_soon', 'Coming Soon'

    class WetDryCapability(models.TextChoices):
        DRY_ONLY = 'dry', 'Dry Only'
        WET_ONLY = 'wet', 'Wet Only'
        BOTH = 'both', 'Wet & Dry'

    # Identity
    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True, blank=True, max_length=250)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.ACTIVE)
    category = models.ForeignKey(
        Category, on_delete=models.SET_NULL,
        null=True, blank=True, related_name='inflatables'
    )
    subcategory = models.CharField(max_length=100, blank=True)
    tags = models.ManyToManyField(Tag, blank=True)
    featured = models.BooleanField(default=False)

    # Descriptions
    short_description = models.CharField(max_length=300)
    description = models.TextField()
    supervision_notes = models.TextField(blank=True)
    cleaning_notes = models.TextField(blank=True)
    delivery_limitations = models.TextField(blank=True)
    setup_requirements = models.TextField(blank=True)

    # Physical specs
    length_ft = models.DecimalField(max_digits=6, decimal_places=1, null=True, blank=True)
    width_ft = models.DecimalField(max_digits=6, decimal_places=1, null=True, blank=True)
    height_ft = models.DecimalField(max_digits=6, decimal_places=1, null=True, blank=True)
    wet_dry = models.CharField(max_length=10, choices=WetDryCapability.choices, default=WetDryCapability.DRY_ONLY)
    age_recommendation = models.CharField(max_length=100, blank=True, help_text='e.g. Ages 3-12')
    capacity = models.PositiveIntegerField(null=True, blank=True, help_text='Max occupancy')
    power_requirements = models.CharField(max_length=200, blank=True, help_text='e.g. 1 standard 20-amp outlet')

    # Pricing (base; detailed rules in pricing app)
    base_price = models.DecimalField(max_digits=10, decimal_places=2)
    weekday_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    weekend_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    holiday_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    deposit_percentage = models.DecimalField(
        max_digits=5, decimal_places=2, default=30.00,
        help_text='Deposit as a percentage of total (e.g. 30 = 30%)'
    )

    # Inventory
    quantity = models.PositiveIntegerField(default=1, help_text='Number of units available')

    # Media
    thumbnail = models.ImageField(upload_to='inflatables/thumbnails/', null=True, blank=True)
    video_embed_url = models.URLField(blank=True, help_text='YouTube or Vimeo embed URL')

    # SEO
    meta_title = models.CharField(max_length=200, blank=True)
    meta_description = models.TextField(blank=True)
    og_image = models.ImageField(upload_to='inflatables/og/', null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Inflatable'
        verbose_name_plural = 'Inflatables'
        ordering = ['-featured', 'title']

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)

    @property
    def dimensions_display(self):
        parts = []
        if self.length_ft:
            parts.append(f"{self.length_ft}L")
        if self.width_ft:
            parts.append(f"{self.width_ft}W")
        if self.height_ft:
            parts.append(f"{self.height_ft}H")
        return " × ".join(parts) + " ft" if parts else ""


class InflatableMedia(models.Model):
    class MediaType(models.TextChoices):
        IMAGE = 'image', 'Image'
        VIDEO = 'video', 'Video'

    inflatable = models.ForeignKey(
        Inflatable, on_delete=models.CASCADE, related_name='media'
    )
    media_type = models.CharField(max_length=10, choices=MediaType.choices, default=MediaType.IMAGE)
    image = models.ImageField(upload_to='inflatables/gallery/', null=True, blank=True)
    video_url = models.URLField(blank=True, help_text='YouTube/Vimeo embed URL (for video type)')
    alt_text = models.CharField(max_length=200, blank=True)
    caption = models.CharField(max_length=300, blank=True)
    sort_order = models.PositiveIntegerField(default=0)
    is_thumbnail = models.BooleanField(default=False)

    class Meta:
        verbose_name = 'Media'
        verbose_name_plural = 'Media'
        ordering = ['sort_order', 'id']

    def __str__(self):
        return f'{self.inflatable.title} — {self.media_type} #{self.sort_order}'
