from django.contrib.contenttypes.models import ContentType
from rest_framework import permissions
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Comment
from .serializers import CommentSerializer


class CommentableMixin:
    """Adds a /comments/ action (list+create) backed by core.Comment via GenericForeignKey."""

    @action(detail=True, methods=["get", "post"], permission_classes=[permissions.IsAuthenticatedOrReadOnly])
    def comments(self, request, *args, **kwargs):
        obj = self.get_object()
        content_type = ContentType.objects.get_for_model(obj)

        if request.method == "POST":
            if not request.user.is_authenticated:
                return Response({"detail": "Authentication required."}, status=401)
            serializer = CommentSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            serializer.save(author=request.user, content_type=content_type, object_id=obj.pk)

            owner = getattr(obj, "owner", None) or getattr(obj, "author", None)
            if owner is not None:
                from notifications.utils import notify

                notify(owner, request.user, "comment", target=obj)

            return Response(serializer.data, status=201)

        queryset = Comment.objects.filter(content_type=content_type, object_id=obj.pk).select_related("author")
        page = self.paginate_queryset(queryset)
        serializer = CommentSerializer(page if page is not None else queryset, many=True)
        if page is not None:
            return self.get_paginated_response(serializer.data)
        return Response(serializer.data)
