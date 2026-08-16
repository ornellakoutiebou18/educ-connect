from django.contrib import admin
from .models import Notification


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('id', 'destinataire', 'type', 'titre', 'lus', 'date')
    list_filter = ('type', 'lus')
    search_fields = ('titre', 'contenu', 'destinataire__username')
    date_hierarchy = 'date'
    list_editable = ('lus',)
