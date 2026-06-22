from django.db.models import Q
from rest_framework import permissions, viewsets

from core.views import CommentableMixin
from posts.views import IsOwnerOrReadOnly

from .models import BlogPost
from .serializers import BlogPostSerializer


class BlogPostViewSet(CommentableMixin, viewsets.ModelViewSet):
    queryset = BlogPost.objects.select_related("author").prefetch_related("hashtags")
    serializer_class = BlogPostSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]
    lookup_field = "slug"

    def get_queryset(self):
        queryset = super().get_queryset()
        params = self.request.query_params
        username = params.get("username")
        if username:
            queryset = queryset.filter(author__username=username)
        search = params.get("search")
        if search:
            queryset = queryset.filter(Q(title__icontains=search) | Q(body__icontains=search))
        hashtag = params.get("hashtag")
        if hashtag:
            queryset = queryset.filter(hashtags__name__iexact=hashtag.lstrip("#").lower())
        return queryset.distinct()

    def get_serializer_context(self):
        return {"request": self.request}

    def perform_create(self, serializer):
        serializer.save()
