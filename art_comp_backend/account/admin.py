from django.contrib import admin
from .models import User

from django.contrib.auth.admin import UserAdmin
from django.contrib.admin.models import LogEntry

admin.site.register(LogEntry)

# from django.contrib.admin.models import LogEntry
#
# class CustomLogEntryAdmin(admin.ModelAdmin):
#     raw_id_fields = ('user',)
#
# admin.site.unregister(LogEntry)
# admin.site.register(LogEntry, CustomLogEntryAdmin)


# class CustomUserAdmin(UserAdmin):
#     def delete_queryset(self, request, queryset):
#         for obj in queryset:
#             obj.delete()

admin.site.register(User)
