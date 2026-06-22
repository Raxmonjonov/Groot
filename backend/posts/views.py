from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from core.views import CommentableMixin

from .models import Post
from .serializers import PostSerializer


class IsOwnerOrReadOnly(permissions.BasePermission):
    """Allows write access only to the object's owner, checking 'owner' then 'author'."""

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        owner_id = getattr(obj, "owner_id", None) or getattr(obj, "author_id", None)
        return owner_id == request.user.id


class PostViewSet(CommentableMixin, viewsets.ModelViewSet):
    queryset = Post.objects.select_related("owner").prefetch_related("hashtags", "likes")
    serializer_class = PostSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]

    def get_queryset(self):
        queryset = super().get_queryset()
        params = self.request.query_params
        username = params.get("username")
        if username:
            queryset = queryset.filter(owner__username=username)
        search = params.get("search")
        if search:
            queryset = queryset.filter(caption__icontains=search)
        hashtag = params.get("hashtag")
        if hashtag:
            queryset = queryset.filter(hashtags__name__iexact=hashtag.lstrip("#").lower())
        if params.get("following") == "true" and self.request.user.is_authenticated:
            queryset = queryset.filter(owner__in=self.request.user.following.all())
        return queryset.distinct()

    def get_serializer_context(self):
        return {"request": self.request}

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def like(self, request, pk=None):
        post = self.get_object()
        if post.likes.filter(id=request.user.id).exists():
            post.likes.remove(request.user)
            liked = False
        else:
            post.likes.add(request.user)
            liked = True
            from notifications.utils import notify

            notify(post.owner, request.user, "like", target=post)
        return Response({"liked": liked, "like_count": post.likes.count()})

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def repost(self, request, pk=None):
        post = self.get_object()
        original = post.repost_of or post

        repost = Post.objects.create(owner=request.user, repost_of=original, media_type=original.media_type)

        from notifications.utils import notify

        notify(original.owner, request.user, "repost", target=original)

        serializer = self.get_serializer(repost)
        return Response(serializer.data, status=201)
