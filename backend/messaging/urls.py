from django.urls import path

from .views import MessageThreadView, ThreadListView

urlpatterns = [
    path("threads/", ThreadListView.as_view(), name="message_threads"),
    path("with/<str:username>/", MessageThreadView.as_view(), name="message_thread"),
]
