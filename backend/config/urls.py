"""
URL configuration for Bounce House Houston backend.
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.contrib.sitemaps.views import sitemap

admin.site.site_header = "Bounce House Houston Admin"
admin.site.site_title = "BHH Admin"
admin.site.index_title = "Bounce House Houston Management"

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/v1/', include('config.api_urls')),
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
