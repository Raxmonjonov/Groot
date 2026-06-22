from django.contrib import admin

from .models import Comment, Hashtag

admin.site.register(Hashtag)
admin.site.register(Comment)
