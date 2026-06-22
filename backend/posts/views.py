from datetime import timedelta

from django.contrib.contenttypes.models import ContentType
from django.db.models import Case, Count, ExpressionWrapper, F, FloatField, IntegerField, OuterRef, Subquery, When
from django.db.models.functions import Coalesce, Now, Power
from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from core.models import Comment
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
        following = params.get("following") == "true" and self.request.user.is_authenticated
        if following:
            queryset = queryset.filter(owner__in=self.request.user.following.all())

        if not username and not search and not hashtag:
            queryset = self._rank_by_relevance(queryset)
        return queryset.distinct()

    def _rank_by_relevance(self, queryset):
        """Ranks posts like a typical social feed: engagement (likes/comments/reposts),
        weighted toward people the viewer follows, decaying with the post's age -
        not a strict reverse-chronological timeline."""
        post_ct = ContentType.objects.get_for_model(Post)
        comment_counts = (
            Comment.objects.filter(content_type=post_ct, object_id=OuterRef("pk"))
            .values("object_id")
            .annotate(total=Count("id"))
            .values("total")
        )

        following_ids = []
        user = self.request.user
        if user.is_authenticated:
            following_ids = list(user.following.values_list("id", flat=True))

        queryset = queryset.annotate(
            like_total=Count("likes", distinct=True),
            repost_total=Count("reposts", distinct=True),
            comment_total=Coalesce(Subquery(comment_counts, output_field=IntegerField()), 0),
            age_hours=ExpressionWrapper(
                (Now() - F("created_at")) / timedelta(hours=1),
                output_field=FloatField(),
            ),
        )

        affinity_boost = 2.0 if following_ids else 1.0
        queryset = queryset.annotate(
            engagement=ExpressionWrapper(
                F("like_total") * 1.0 + F("comment_total") * 2.0 + F("repost_total") * 1.5,
                output_field=FloatField(),
            ),
        ).annotate(
            relevance=ExpressionWrapper(
                Case(
                    When(owner_id__in=following_ids, then=F("engagement") * affinity_boost),
                    default=F("engagement"),
                    output_field=FloatField(),
                )
                / Power(F("age_hours") + 2, 1.5),
                output_field=FloatField(),
            )
        )
        return queryset.order_by("-relevance", "-created_at")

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
