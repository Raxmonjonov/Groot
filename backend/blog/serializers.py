from rest_framework import serializers

from accounts.serializers import UserSerializer
from core.utils import get_or_create_hashtags
from posts.serializers import HashtagSerializer

from .models import BlogPost


class BlogPostSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    hashtags = HashtagSerializer(many=True, read_only=True)
    hashtags_input = serializers.ListField(
        child=serializers.CharField(), write_only=True, required=False
    )

    class Meta:
        model = BlogPost
        fields = [
            "id",
            "author",
            "title",
            "slug",
            "cover_image",
            "body",
            "hashtags",
            "hashtags_input",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "author", "slug", "created_at", "updated_at"]

    def create(self, validated_data):
        tags = validated_data.pop("hashtags_input", [])
        validated_data["author"] = self.context["request"].user
        post = BlogPost.objects.create(**validated_data)
        post.hashtags.set(get_or_create_hashtags(tags))
        return post

    def update(self, instance, validated_data):
        tags = validated_data.pop("hashtags_input", None)
        instance = super().update(instance, validated_data)
        if tags is not None:
            instance.hashtags.set(get_or_create_hashtags(tags))
        return instance
