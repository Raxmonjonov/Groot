from rest_framework import serializers

from accounts.serializers import UserSerializer
from core.models import Hashtag
from core.utils import get_or_create_hashtags

from .models import Post


class HashtagSerializer(serializers.ModelSerializer):
    class Meta:
        model = Hashtag
        fields = ["id", "name", "slug"]


class RepostOriginSerializer(serializers.ModelSerializer):
    owner = UserSerializer(read_only=True)
    hashtags = HashtagSerializer(many=True, read_only=True)

    class Meta:
        model = Post
        fields = ["id", "owner", "media_file", "media_type", "caption", "hashtags", "created_at"]


class PostSerializer(serializers.ModelSerializer):
    owner = UserSerializer(read_only=True)
    hashtags = HashtagSerializer(many=True, read_only=True)
    hashtags_input = serializers.ListField(
        child=serializers.CharField(), write_only=True, required=False
    )
    media_file = serializers.FileField(required=False)
    like_count = serializers.IntegerField(source="likes.count", read_only=True)
    is_liked = serializers.SerializerMethodField()
    repost_of = RepostOriginSerializer(read_only=True)
    repost_count = serializers.IntegerField(source="reposts.count", read_only=True)

    class Meta:
        model = Post
        fields = [
            "id",
            "owner",
            "media_file",
            "media_type",
            "caption",
            "hashtags",
            "hashtags_input",
            "like_count",
            "is_liked",
            "repost_of",
            "repost_count",
            "created_at",
        ]
        read_only_fields = ["id", "owner", "created_at"]

    def get_is_liked(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return False
        return obj.likes.filter(id=request.user.id).exists()

    def create(self, validated_data):
        tags = validated_data.pop("hashtags_input", [])
        validated_data["owner"] = self.context["request"].user
        post = Post.objects.create(**validated_data)
        post.hashtags.set(get_or_create_hashtags(tags))
        return post

    def update(self, instance, validated_data):
        tags = validated_data.pop("hashtags_input", None)
        instance = super().update(instance, validated_data)
        if tags is not None:
            instance.hashtags.set(get_or_create_hashtags(tags))
        return instance
