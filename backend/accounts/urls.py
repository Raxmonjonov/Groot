from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    FollowToggleView,
    GoogleLoginView,
    LoginView,
    MeView,
    PublicProfileView,
    RegisterView,
)

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("login/", LoginView.as_view(), name="login"),
    path("refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("google/", GoogleLoginView.as_view(), name="google_login"),
    path("me/", MeView.as_view(), name="me"),
    path("users/<str:username>/", PublicProfileView.as_view(), name="public_profile"),
    path("users/<str:username>/follow/", FollowToggleView.as_view(), name="follow_toggle"),
]
