from django.contrib import admin
from .models import Room, Message, Profile, Attachment

admin.site.register(Room)
admin.site.register(Message)
admin.site.register(Profile)
admin.site.register(Attachment)